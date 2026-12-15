'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import BuyButton from '@/components/BuyButton'
import { OFFER_MIN_SHARE, offerPayDeadline, offerStillPayable } from '@/lib/offers'

const usd = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })
const when = (d) =>
  new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

// Make an Offer on a Buy Now piece. The artist sees the offers here (and on My Sales)
// and accepts or declines. An accepted offer can be paid at the offered price.
export default function OfferBox({ artworkId, artistId, price }) {
  const [user, setUser] = useState(undefined)
  const [offers, setOffers] = useState([])
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState(false)

  const min = Math.ceil(Number(price) * OFFER_MIN_SHARE * 100) / 100
  const isArtist = user && user.id === artistId

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('offers')
      .select('id, buyer_id, amount_usd, message, status, created_at, responded_at, profiles(display_name)')
      .eq('artwork_id', artworkId)
      .order('created_at', { ascending: false })
    setOffers(data || [])
  }, [artworkId])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
  }, [])

  useEffect(() => {
    if (user) load()
  }, [user, load])

  if (user === undefined) return null
  if (user === null)
    return (
      <p className="muted small" style={{ marginTop: 14 }}>
        Want to offer a different price? <Link href="/signin">Sign in</Link> to make an offer.
      </p>
    )

  async function respond(id, accept) {
    setBusy(true)
    const { error } = await supabase.rpc('respond_offer', { p_offer: id, p_accept: accept })
    setBusy(false)
    if (error) return setMsg('Could not update that offer. Please refresh and try again.')
    load()
  }

  // The artist's view: every offer on this piece.
  if (isArtist) {
    const pending = offers.filter((o) => o.status === 'pending')
    return (
      <div className="offer-box">
        <h3>Offers</h3>
        {offers.length === 0 && <p className="muted small">No offers yet.</p>}
        <ul className="offer-list">
          {offers.map((o) => (
            <li key={o.id}>
              <span className="who">{o.profiles?.display_name || 'A member'}</span>
              <b>{usd(o.amount_usd)}</b>
              <span className="offer-status">{o.status}</span>
              {o.status === 'pending' && (
                <span className="offer-actions">
                  <button className="btn solid" disabled={busy} onClick={() => respond(o.id, true)}>Accept</button>
                  <button className="btn" disabled={busy} onClick={() => respond(o.id, false)}>Decline</button>
                </span>
              )}
              {o.message && <p className="msg-text">“{o.message}”</p>}
            </li>
          ))}
        </ul>
        {pending.length > 1 && (
          <p className="muted small">
            You can accept more than one offer. Whoever pays first gets the piece.
          </p>
        )}
        {msg && <p className="msg">{msg}</p>}
      </div>
    )
  }

  // The buyer's view.
  const mine = offers.filter((o) => o.buyer_id === user.id)
  const payable = mine.find((o) => offerStillPayable(o))
  const pending = mine.find((o) => o.status === 'pending')

  async function withdraw(id) {
    setBusy(true)
    const { error } = await supabase.rpc('withdraw_offer', { p_offer: id })
    setBusy(false)
    if (error) return setMsg('Could not withdraw that offer.')
    load()
  }

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    const value = Math.round(Number(amount) * 100) / 100
    if (!(value >= min)) return setMsg(`Offers must be at least ${usd(min)}.`)
    if (!(value < Number(price))) return setMsg(`That is the full price. Use Buy Now instead.`)
    setBusy(true)
    const { error } = await supabase.from('offers').insert({
      artwork_id: artworkId,
      buyer_id: user.id,
      amount_usd: value,
      message: note.trim() || null,
    })
    setBusy(false)
    if (error)
      return setMsg(
        error.code === '23505'
          ? 'You already have an offer waiting on this piece.'
          : 'Could not send your offer. The piece may have just sold.'
      )
    setAmount('')
    setNote('')
    setOpen(false)
    load()
  }

  if (payable)
    return (
      <div className="offer-box">
        <h3>Your Offer Was Accepted</h3>
        <p className="muted small">
          Pay by {when(offerPayDeadline(payable.responded_at))} to get it at your price. If someone
          buys it first, it is gone.
        </p>
        <BuyButton artworkId={artworkId} offerId={payable.id} price={usd(payable.amount_usd)} label="Pay Your Offer" />
      </div>
    )

  if (pending)
    return (
      <div className="offer-box">
        <h3>Offer Sent</h3>
        <p className="muted small">
          You offered {usd(pending.amount_usd)}. The artist will accept or decline it. Check back here
          or on My Sales.
        </p>
        <button className="btn" disabled={busy} onClick={() => withdraw(pending.id)}>Withdraw Offer</button>
        {msg && <p className="msg">{msg}</p>}
      </div>
    )

  const last = mine[0]
  return (
    <div className="offer-box">
      {last?.status === 'declined' && (
        <p className="muted small">The artist declined your offer of {usd(last.amount_usd)}. You can try again.</p>
      )}
      {!open ? (
        <button className="btn" onClick={() => setOpen(true)}>Make An Offer</button>
      ) : (
        <form onSubmit={submit}>
          <h3>Make An Offer</h3>
          <p className="muted small">
            Offer at least {usd(min)}. The artist can accept or decline. You only pay if they accept.
          </p>
          <div className="row">
            <input type="number" min={min} step="any" placeholder="Your offer in USD" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            <button className="btn solid" disabled={busy}>{busy ? 'Sending...' : 'Send Offer'}</button>
          </div>
          <textarea maxLength={500} placeholder="Add a note to the artist (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
        </form>
      )}
      {msg && <p className="msg">{msg}</p>}
    </div>
  )
}
