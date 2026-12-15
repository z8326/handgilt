import { Suspense } from 'react'
import Link from 'next/link'
import { connection } from 'next/server'
import { supabase } from '@/lib/supabase'

const stars = (n) => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n))

async function Gallery() {
  await connection()
  const { data, error } = await supabase
    .from('artworks')
    .select('id, title, art_type, medium, price, currency, image_url, status, profiles(display_name), reviews(rating)')
    .order('created_at', { ascending: false })

  if (error) return <div className="empty">Something went wrong loading the gallery.</div>
  if (!data.length)
    return <div className="empty">No art has been listed yet. The first pieces will appear here.</div>

  return (
    <div className="masonry">
      {data.map((a) => {
        const n = a.reviews.length
        const avg = n ? a.reviews.reduce((s, r) => s + r.rating, 0) / n : 0
        return (
          <Link className="piece" href={`/art/${a.id}`} key={a.id}>
            <div className="mat">
              <img src={a.image_url} alt={a.title} />
            </div>
            <div className="label">
              <b>
                {a.title}
                {a.status === 'sold' && <span className="sold">Sold</span>}
              </b>
              {a.profiles?.display_name}
              <br />
              {a.medium || a.art_type}
              <br />
              {n > 0 && (
                <>
                  <span className="stars">{stars(avg)}</span> {n} ·{' '}
                </>
              )}
              <span className="price">{a.price} {a.currency}</span>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

function Board({ title, note, rows, empty }) {
  return (
    <div className="board">
      <h3>{title}</h3>
      <p className="muted">{note}</p>
      {rows.length ? (
        <ol>
          {rows.map((r, i) => (
            <li className="lbrow" key={r.id}>
              <span className="rk">{i + 1}</span>
              <span>
                {r.name}
                <br />
                <small className="muted">{r.sub}</small>
              </span>
              <span className="val">{r.val}</span>
            </li>
          ))}
        </ol>
      ) : (
        <div className="empty">{empty}</div>
      )}
    </div>
  )
}

async function Leaderboards() {
  await connection()
  const { data } = await supabase.from('artist_stats').select('*')
  const rows = data || []

  const sold = rows
    .filter((r) => r.listed >= 3)
    .sort((a, b) => b.sold / b.listed - a.sold / a.listed || b.listed - a.listed)
    .slice(0, 10)
    .map((r) => ({
      id: r.id,
      name: r.display_name,
      sub: `${r.sold} of ${r.listed} sold`,
      val: Math.round((r.sold / r.listed) * 100) + '%',
    }))

  const rated = rows
    .filter((r) => r.review_count > 0)
    .sort((a, b) => Number(b.weighted_rating) - Number(a.weighted_rating))
    .slice(0, 10)
    .map((r) => ({
      id: r.id,
      name: r.display_name,
      sub: `${r.review_count} ratings`,
      val: Number(r.weighted_rating).toFixed(2) + ' ★',
    }))

  return (
    <div className="boards">
      <Board title="Most Sold" note="Share of an artist’s listings that have sold. Artists need at least 3 listings." rows={sold} empty="No artist has 3 listings yet." />
      <Board title="Highest Rated" note="Average rating, weighted so a single review can’t win." rows={rated} empty="No ratings yet. Open a piece and be the first." />
    </div>
  )
}

export default function Home() {
  return (
    <main>
      <div className="hero">
        <h1>Original Art, Made by Hand and Bought with Crypto.</h1>
        <p>
          Every piece on Handgilt is declared human-made, with the artist’s
          process on record. Artists list their work, set their price in ETH,
          BTC or USDC, and the community decides what rises.
        </p>
      </div>
      <section id="gallery">
        <h2>Gallery</h2>
        <Suspense fallback={<div className="empty">Loading the gallery...</div>}>
          <Gallery />
        </Suspense>
      </section>
      <section id="leaders">
        <h2>Leaderboards</h2>
        <Suspense fallback={<div className="empty">Loading the leaderboards...</div>}>
          <Leaderboards />
        </Suspense>
      </section>
    </main>
  )
}