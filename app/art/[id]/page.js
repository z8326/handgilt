import { Suspense } from 'react'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import ReviewForm from '@/components/ReviewForm'

const stars = (n) => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n))

async function Detail({ params }) {
  const { id } = await params
  await connection()
  const { data: a } = await supabase
    .from('artworks')
    .select(
      'id, artist_id, title, art_type, medium, price, currency, image_url, status, process_note, profiles(display_name), reviews(id, rating, body, created_at, profiles(display_name))'
    )
    .eq('id', id)
    .maybeSingle()
  if (!a) notFound()

  const avg = a.reviews.length
    ? a.reviews.reduce((s, r) => s + r.rating, 0) / a.reviews.length
    : 0

  return (
    <div className="detail">
      <div className="mat">
        <img src={a.image_url} alt={a.title} />
      </div>
      <div>
        <h1>{a.title}</h1>
        <p className="muted">
          {a.profiles?.display_name} · {a.art_type}
          <br />
          {a.medium}
        </p>
        <h3 className="small-head">How It Was Made</h3>
        <p>{a.process_note}</p>
        <p className="big-price">
          {a.price} {a.currency}
          {a.status === 'sold' && <span className="sold">Sold</span>}
        </p>
        <p>
          <span className="stars">{stars(avg)}</span>{' '}
          <span className="muted">
            {a.reviews.length ? `${avg.toFixed(1)} from ${a.reviews.length} ratings` : 'No ratings yet'}
          </span>
        </p>
        <p className="muted">Checkout with crypto is coming soon.</p>
        <ReviewForm artworkId={a.id} artistId={a.artist_id} />
        <div className="reviews">
          {a.reviews
            .filter((r) => r.body)
            .map((r) => (
              <div className="review" key={r.id}>
                <b>{r.profiles?.display_name}</b> <span className="stars">{stars(r.rating)}</span>
                <br />
                {r.body}
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}

export default function ArtPage({ params }) {
  return (
    <main>
      <Suspense fallback={<div className="empty">Loading...</div>}>
        <Detail params={params} />
      </Suspense>
    </main>
  )
}