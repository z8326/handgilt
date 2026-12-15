import { Suspense } from 'react'
import Link from 'next/link'
import { connection } from 'next/server'
import { supabase } from '@/lib/supabase'

const stars = (n) => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n))
const usd = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })

function timeLeft(end) {
  const ms = new Date(end) - Date.now()
  if (ms <= 0) return 'Ended'
  const d = Math.floor(ms / 86400000)
  const h = Math.floor((ms % 86400000) / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  return d > 0 ? `${d}d ${h}h left` : h > 0 ? `${h}h ${m}m left` : `${m}m left`
}

async function Gallery() {
  await connection()
  const { data, error } = await supabase
    .from('artworks')
    .select(
      'id, title, art_type, medium, price, currency, price_usd, sale_type, auction_ends_at, image_url, status, profiles(display_name), reviews(rating), bids(amount_usd)'
    )
    .order('created_at', { ascending: false })

  if (error) return <div className="empty">Something went wrong loading the gallery.</div>
  if (!data.length)
    return <div className="empty">No art has been listed yet. The first pieces will appear here.</div>

  return (
    <div className="masonry">
      {data.map((a) => {
        const n = a.reviews.length
        const avg = n ? a.reviews.reduce((s, r) => s + r.rating, 0) / n : 0
        const auction = a.sale_type === 'auction'
        const top = a.bids.length ? Math.max(...a.bids.map((b) => Number(b.amount_usd))) : null
        const priceText = auction
          ? usd(top ?? a.price_usd)
          : a.price_usd != null
            ? usd(a.price_usd)
            : `${a.price} ${a.currency}`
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
              <span className="price">{priceText}</span>
              {auction ? (
                <span> · {top ? 'Current Bid' : 'Starting Bid'} · {timeLeft(a.auction_ends_at)}</span>
              ) : (
                <span> · Buy Now</span>
              )}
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
    <main className="home">
      <section className="inner hero">
        <div>
          <p className="eyebrow">Human-Made Art · Online Gallery</p>
          <h1>
            Original Art.<br />
            Made By Hand.<br />
            <em>Paid Your Way.</em>
          </h1>
          <p className="sub">
            Every piece on Handgilt is declared human-made, with the artist’s
            process on record. Artists set their prices in dollars, and buyers
            pay by card or with crypto.
          </p>
          <div className="actions">
            <a className="btn solid" href="#gallery">Browse The Gallery</a>
            <Link className="btn" href="/sell">Start Selling</Link>
          </div>
        </div>
        <div className="card-wrap">
          <div className="bizcard" aria-hidden="true">
            <span className="bc-name">HANDGILT</span>
            <p className="bc-line">Original Art. Human-Made.</p>
            <div className="bc-foot">
              <span>Est. 2026</span>
              <span>Card Or Crypto</span>
            </div>
          </div>
          <p className="card-caption">
            <em>Aristotle With A Bust Of Homer</em>
            <span>Rembrandt, 1653 · Public Domain · The Metropolitan Museum Of Art</span>
          </p>
        </div>
      </section>

      <div className="strip">
        <div className="inner">
          <span>Human-Made Only</span>
          <span>Artist-Set Prices</span>
          <span>Community-Rated</span>
          <span>Card Or Crypto</span>
        </div>
      </div>

      <section id="about" className="band-bone">
        <div className="inner">
          <h2>Art Deserves Better Than A Feed.</h2>
          <p className="lead">
            Most places to sell art are built around algorithms that bury the
            work. Handgilt is built around the artist. You decide what to make,
            how to show it, and what it is worth. We provide the gallery, the
            audience, and a reason to keep posting.
          </p>
          <div className="pillars">
            <div className="pillar">
              <span className="pn">01</span>
              <h3>Human-Made Only</h3>
              <p>Every piece carries the artist’s declaration and a note on how it was made. No AI-generated art.</p>
            </div>
            <div className="pillar">
              <span className="pn">02</span>
              <h3>Freedom To Create</h3>
              <p>Paint, print, sculpt, draw, or build digitally. No trends to chase and no template to fit.</p>
            </div>
            <div className="pillar">
              <span className="pn">03</span>
              <h3>A Community That Rates</h3>
              <p>Honest reviews help artists grow, and the best work rises on the leaderboards.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="inner">
          <h2 className="section-title">How It Works</h2>
          <div className="steps">
            <div className="step">
              <span className="num">1</span>
              <h3>Join</h3>
              <p>Create a free account and pick the name that goes on your art.</p>
            </div>
            <div className="step">
              <span className="num">2</span>
              <h3>List</h3>
              <p>Add a photo, set your price in dollars, and choose Buy Now or Accept Bids.</p>
            </div>
            <div className="step">
              <span className="num">3</span>
              <h3>Earn</h3>
              <p>Members rate and review your work, so your reputation grows with every piece.</p>
            </div>
            <div className="step">
              <span className="num">4</span>
              <h3>Rise</h3>
              <p>Climb the Most Sold and Highest Rated leaderboards to be seen first.</p>
            </div>
          </div>
          <p className="note">
            Handgilt is new. Artists can build their galleries and the
            community can rate, review, and bid today. Checkout by card or
            crypto is coming soon.
          </p>
        </div>
      </section>

      <section id="gallery" className="band-tight">
        <div className="inner">
          <h2 className="section-title">The Gallery</h2>
          <Suspense fallback={<div className="empty">Loading the gallery...</div>}>
            <Gallery />
          </Suspense>
        </div>
      </section>

      <section id="leaders" className="band-tight">
        <div className="inner">
          <h2 className="section-title">Leaderboards</h2>
          <Suspense fallback={<div className="empty">Loading the leaderboards...</div>}>
            <Leaderboards />
          </Suspense>
        </div>
      </section>

      <section className="cta">
        <div className="inner">
          <h2>Your Work Belongs On A Wall.</h2>
          <p>Join the first artists on Handgilt and build a gallery that earns its reputation.</p>
          <Link className="btn dark" href="/signup">Create Your Account</Link>
        </div>
      </section>
    </main>
  )
}