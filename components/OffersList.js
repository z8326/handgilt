'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { offerPayDeadline, offerStillPayable } from '@/lib/offers'

const usd = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })
const when = (d) =>
  new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

// On My Sales: offers people made on your art, and offers you made.
export default function OffersList() {
  const [user, setUser] = useState(undefined)
  const [rows, setRows] = useState([])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('offers')
      .select('id, artwork_id, buyer_id, amount_usd, message, status, created_at, responded_at, profiles(display_name), artworks(title, artist_id, status)')
      .order('created_at', { ascending: false })
      .limit(100)
    setRows(data || [])
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
  }, [])
  useEffect(() => {
    if (user) load()
  }, [user, load])

  if (!user) return null

  async function respond(id, accept) {
    setBusy(true)
    setMsg('')
    const { error } = await supabase.rpc('respond_offer', { p_offer: id, p_accept: accept })
    setBusy(false)
    if (error) return setMsg('Could not update that offer. Please refresh and try again.')
    load()
  }

  const received = rows.filter((o) => o.artworks?.artist_id === user.id)
  const sent = rows.filter((o) => o.buyer_id === user.id)

  const status = (o) => {
    if (o.artworks?.status === 'sold') return 'sold'
    if (o.status === 'accepted' && !offerStillPayable(o)) return 'expired'
    return o.status
  }

  return (
    <>
      <h2 className="small-head" style={{ marginTop: 48 }}>Offers On Your Art</h2>
      {received.length === 0 ? (
        <p className="muted">No offers yet.</p>
      ) : (
        <ul className="offer-list">
          {received.map((o) => (
            <li key={o.id}>
              <span>
                <Link href={`/art/${o.artwork_id}`}>{o.artworks?.title}</Link>
                <span className="muted"> · from {o.profiles?.display_name || 'a member'}</span>
              </span>
              <b>{usd(o.amount_usd)}</b>
              <span className="offer-status">{status(o)}</span>
              {o.status === 'pending' && o.artworks?.status === 'available' && (
                <span className="offer-actions">
                  <button className="btn solid" disabled={busy} onClick={() => respond(o.id, true)}>Accept</button>
                  <button className="btn" disabled={busy} onClick={() => respond(o.id, false)}>Decline</button>
                </span>
              )}
              {o.message && <p className="msg-text">“{o.message}”</p>}
            </li>
          ))}
        </ul>
      )}

      <h2 className="small-head" style={{ marginTop: 40 }}>Offers You Made</h2>
      {sent.length === 0 ? (
        <p className="muted">You have not made any offers.</p>
      ) : (
        <ul className="offer-list">
          {sent.map((o) => (
            <li key={o.id}>
              <Link href={`/art/${o.artwork_id}`}>{o.artworks?.title}</Link>
              <b>{usd(o.amount_usd)}</b>
              <span className="offer-status">{status(o)}</span>
              {offerStillPayable(o) && o.artworks?.status === 'available' && (
                <span className="muted small">
                  Pay by {when(offerPayDeadline(o.responded_at))} on the{' '}
                  <Link href={`/art/${o.artwork_id}`}>art page</Link>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {msg && <p className="msg">{msg}</p>}
    </>
  )
}
