import { Suspense } from 'react'
import Link from 'next/link'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import ReviewForm from '@/components/ReviewForm'
import BidForm from '@/components/BidForm'
import BuyButton from '@/components/BuyButton'
import ReportButton from '@/components/ReportButton'
import ProofForm from '@/components/ProofForm'
import AuctionPay from '@/components/AuctionPay'
import OfferBox from '@/components/OfferBox'
import { auctionPayer } from '@/lib/auction'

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

async function Detail({ params }) {
  const { id } = await params
  await connection()
  const { data: a } = await supabase
    .from('artworks')
    .select(
      'id, artist_id, title, art_type, medium, price, currency, price_usd, sale_type, auction_ends_at, image_url, status, process_note, proofs(status, image_urls, note), profiles(display_name), reviews(id, rating, body, created_at, profiles(display_name)), bids(id, bidder_id, amount_usd, created_at, profiles(display_name))'
    )
    .eq('id', id)
    .maybeSingle()
  if (!a) notFound()

  const avg = a.reviews.length
    ? a.reviews.reduce((s, r) => s + r.rating, 0) / a.reviews.length
    : 0

  const proof = [].concat(a.proofs || []).find((p) => p.status === 'approved')
  const auction = a.sale_type === 'auction'
  const bids = [...a.bids].sort((x, y) => Number(y.amount_usd) - Number(x.amount_usd))
  const top = bids.length ? Number(bids[0].amount_usd) : null
  const ended = auction && new Date(a.auction_ends_at) <= new Date()
  const minBid = top ? top + 1 : Number(a.price_usd)
  const payer = ended ? auctionPayer(a.bids, a.auction_ends_at) : null
  const priceText = auction
    ? usd(top ?? a.price_usd)
    : a.price_usd != null
      ? usd(a.price_usd)
      : `${a.price} ${a.currency}`

  return (
    <div className="detail">
      <div className="mat">
        <img src={a.image_url} alt={a.title} />
      </div>
      <div>
        <h1>{a.title}</h1>
        {proof && <p><span className="proof-badge">Process Proof</span></p>}
        <p className="muted">
          <Link href={`/artist/${a.artist_id}`} style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>
            {a.profiles?.display_name}
          </Link>{' '}
          · {a.art_type}
          <br />
          {a.medium}
        </p>
        <h3 className="small-head">How It Was Made</h3>
        <p>{a.process_note}</p>
        {proof && (
          <>
            <h3 className="small-head">Process Proof</h3>
            <div className="proof-gallery">
              {proof.image_urls.map((u) => (
                <a href={u} target="_blank" rel="noreferrer" key={u}>
                  <img src={u} alt={`Work in progress for ${a.title}`} />
                </a>
              ))}
            </div>
            {proof.note && <p className="muted small">{proof.note}</p>}
          </>
        )}
        <ProofForm artworkId={a.id} artistId={a.artist_id} />

        <p className="big-price">
          {priceText}
          {a.status === 'sold' && <span className="sold">Sold</span>}
        </p>
        {auction && (
          <p className="muted">
            {top ? 'Current Bid' : 'Starting Bid'} · {bids.length} {bids.length === 1 ? 'bid' : 'bids'} ·{' '}
            {ended ? 'Auction ended' : timeLeft(a.auction_ends_at)}
          </p>
        )}
        <p>
          <span className="stars">{stars(avg)}</span>{' '}
          <span className="muted">
            {a.reviews.length ? `${avg.toFixed(1)} from ${a.reviews.length} ratings` : 'No ratings yet'}
          </span>
        </p>

        {auction ? (
          <>
            {ended ? (
              a.status === 'available' && (
                <AuctionPay
                  artworkId={a.id}
                  payer={payer && { bidderId: payer.bidderId, amount: payer.amount, rank: payer.rank, deadline: payer.deadline }}
                />
              )
            ) : (
              <BidForm artworkId={a.id} artistId={a.artist_id} minBid={minBid} endsAt={a.auction_ends_at} />
            )}
            {bids.length > 0 && (
              <>
                <h3 className="small-head">Bid History</h3>
                <ul className="bid-list">
                  {bids.slice(0, 5).map((b) => (
                    <li key={b.id}>
                      <span>{b.profiles?.display_name}</span>
                      <b>{usd(b.amount_usd)}</b>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        ) : (
          a.status === 'available' && a.price_usd != null && (
            <>
              <BuyButton artworkId={a.id} price={usd(a.price_usd)} />
              <OfferBox artworkId={a.id} artistId={a.artist_id} price={Number(a.price_usd)} />
            </>
          )
        )}

        <ReviewForm artworkId={a.id} artistId={a.artist_id} />
        <div style={{ marginTop: 28 }}>
          <ReportButton artworkId={a.id} artistId={a.artist_id} />
        </div>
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