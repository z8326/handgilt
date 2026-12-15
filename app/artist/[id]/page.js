import { Suspense } from 'react'
import Link from 'next/link'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export const metadata = { title: 'Artist – Handgilt' }

const usd = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })
const stars = (n) => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n))

async function Artist({ params }) {
  const { id } = await params
  await connection()
  const uuid = /^[0-9a-f-]{36}$/i.test(id)
  if (!uuid) notFound()

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, display_name')
    .eq('id', id)
    .maybeSingle()
  if (!profile) notFound()

  const [{ data: art }, { data: stats }] = await Promise.all([
    supabase
      .from('artworks')
      .select('id, title, medium, art_type, price_usd, sale_type, image_url, status, reviews(rating), proofs(status)')
      .eq('artist_id', id)
      .order('created_at', { ascending: false }),
    supabase.from('artist_stats').select('*').eq('id', id).maybeSingle(),
  ])
  const pieces = art || []

  return (
    <div style={{ padding: '56px 0 80px' }}>
      <p className="eyebrow">Artist</p>
      <h1 style={{ fontSize: 'clamp(40px, 6vw, 72px)' }}>{profile.display_name}</h1>
      <p className="muted" style={{ marginTop: 14 }}>
        {pieces.length} {pieces.length === 1 ? 'piece' : 'pieces'} listed
        {stats?.sold != null && ` · ${stats.sold} sold`}
        {stats?.review_count > 0 && (
          <>
            {' · '}
            <span className="stars">{stars(Number(stats.weighted_rating))}</span>{' '}
            {Number(stats.weighted_rating).toFixed(2)} from {stats.review_count} ratings
          </>
        )}
      </p>
      <div style={{ marginTop: 48 }}>
        {pieces.length ? (
          <div className="masonry">
            {pieces.map((a) => (
              <Link className="piece" href={`/art/${a.id}`} key={a.id}>
                <div className="mat">
                  <img src={a.image_url} alt={a.title} />
                </div>
                <div className="label">
                  <b>
                    {a.title}
                    {a.status === 'sold' && <span className="sold">Sold</span>}
                    {[].concat(a.proofs || []).some((p) => p.status === 'approved') && (
                      <span className="proof-badge">Process Proof</span>
                    )}
                  </b>
                  {a.medium || a.art_type}
                  <br />
                  {a.price_usd != null && <span className="price">{usd(a.price_usd)}</span>}
                  <span> · {a.sale_type === 'auction' ? 'Auction' : 'Buy Now'}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty">This artist has not listed any pieces yet.</div>
        )}
      </div>
    </div>
  )
}

export default function ArtistPage({ params }) {
  return (
    <main>
      <Suspense fallback={<div className="empty">Loading...</div>}>
        <Artist params={params} />
      </Suspense>
    </main>
  )
}
