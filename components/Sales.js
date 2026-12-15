'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

const usd = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 })

function Address({ o }) {
  const a = o.ship_address
  if (!a) return <span className="muted">Digital piece. Nothing to ship.</span>
  return (
    <span>
      {o.ship_name}<br />
      {a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />
      {a.city}, {a.state} {a.postal_code}<br />
      {a.country}
      {o.ship_phone && <><br />{o.ship_phone}</>}
    </span>
  )
}

function SaleRow({ o, mine }) {
  const [tracking, setTracking] = useState(o.tracking_number || '')
  const [shipped, setShipped] = useState(o.shipped_at)
  const [busy, setBusy] = useState(false)

  const [received, setReceived] = useState(o.delivered_at)
  const [err, setErr] = useState('')

  async function confirmReceived() {
    setBusy(true)
    setErr('')
    const { data } = await supabase.auth.getSession()
    const res = await fetch('/api/orders/confirm', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${data.session.access_token}`,
      },
      body: JSON.stringify({ orderId: o.id }),
    })
    const d = await res.json()
    if (res.ok) setReceived(new Date().toISOString())
    else setErr(d.error || 'Something went wrong.')
    setBusy(false)
  }

  async function markShipped() {
    if (!tracking.trim()) return
    setBusy(true)
    const { error } = await supabase
      .from('orders')
      .update({ tracking_number: tracking.trim(), shipped_at: new Date().toISOString() })
      .eq('id', o.id)
    if (!error) setShipped(new Date().toISOString())
    setBusy(false)
  }

  return (
    <div className="review">
      <b><Link href={`/art/${o.artwork_id}`}>{o.artworks?.title}</Link></b> · {usd(o.amount_usd)}
      {mine && <> · You Receive {usd(o.amount_usd - o.fee_usd)} Before Processing Fees</>}
      <br />
      <span className="muted">{new Date(o.created_at).toLocaleDateString()}</span>
      <br /><br />
      {mine && (
        <>
          <b>Ship To</b><br />
          <Address o={o} />
          <br /><br />
        </>
      )}
      {mine && (
        <p className="muted small">
          {o.released_at
            ? 'Payout Sent To Your Stripe Account'
            : o.ship_address
              ? 'Payout Held Until Delivery Is Confirmed'
              : 'Payout Pending'}
        </p>
      )}
      {o.ship_address ? (
        shipped ? (
          <span>
            Shipped · Tracking {o.tracking_number || tracking}
            {!mine && !received && (
              <>
                {' '}
                <button className="btn" onClick={confirmReceived} disabled={busy}>
                  I Received It
                </button>
              </>
            )}
            {!mine && received && ' · Received'}
            {err && <span className="error"> {err}</span>}
          </span>
        ) : mine ? (
          <span>
            <input
              placeholder="Tracking number"
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
            />{' '}
            <button className="btn" onClick={markShipped} disabled={busy || !tracking.trim()}>
              Mark Shipped
            </button>
          </span>
        ) : (
          <span className="muted">Not shipped yet</span>
        )
      ) : null}
    </div>
  )
}

export default function Sales() {
  const [state, setState] = useState('loading')
  const [sales, setSales] = useState([])
  const [buys, setBuys] = useState([])

  useEffect(() => {
    async function load() {
      const { data: s } = await supabase.auth.getSession()
      if (!s.session) return setState('signedout')
      const uid = s.session.user.id
      const { data } = await supabase
        .from('orders')
        .select('*, artworks(title, artist_id)')
        .order('created_at', { ascending: false })
      const rows = data || []
      setSales(rows.filter((o) => o.artworks?.artist_id === uid))
      setBuys(rows.filter((o) => o.buyer_id === uid))
      setState('ready')
    }
    load()
  }, [])

  if (state === 'loading') return <p className="muted">Loading…</p>
  if (state === 'signedout') return <p>Please <Link href="/signin">sign in</Link>.</p>

  return (
    <div>
      <h2>Sales</h2>
      {sales.length === 0 && <p className="muted">No sales yet.</p>}
      {sales.map((o) => <SaleRow key={o.id} o={o} mine />)}
      <h2>Purchases</h2>
      {buys.length === 0 && <p className="muted">No purchases yet.</p>}
      {buys.map((o) => <SaleRow key={o.id} o={o} />)}
    </div>
  )
}
