'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function BidForm({ artworkId, artistId, minBid, endsAt }) {
  const router = useRouter()
  const [user, setUser] = useState(undefined)
  const [amount, setAmount] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
  }, [])

  if (new Date(endsAt) <= new Date()) return <p className="muted">This auction has ended.</p>
  if (user === undefined) return null
  if (user === null) return <Link className="btn" href="/signin">Sign In To Bid</Link>
  if (user.id === artistId) return <p className="muted">You cannot bid on your own work.</p>

  const nice = '$' + Number(minBid).toLocaleString('en-US', { maximumFractionDigits: 2 })

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    const value = Number(amount)
    if (!(value >= minBid)) return setMsg(`Your bid must be at least ${nice}.`)
    setBusy(true)
    const { error } = await supabase.from('bids').insert({
      artwork_id: artworkId,
      bidder_id: user.id,
      amount_usd: value,
    })
    setBusy(false)
    if (error)
      return setMsg('Could not place your bid. Someone may have just outbid you, or the auction may have ended.')
    setAmount('')
    router.refresh()
  }

  return (
    <form onSubmit={submit} className="bid-form">
      <h3>Place A Bid</h3>
      <p className="muted small">
        Minimum bid: {nice}. Bids are not payments yet. When the auction ends,
        the highest bidder will be asked to pay.
      </p>
      <div className="row">
        <input type="number" min="0" step="any" placeholder="Your bid in USD" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        <button className="btn" disabled={busy}>{busy ? 'Placing...' : 'Place Bid'}</button>
      </div>
      {msg && <p className="msg">{msg}</p>}
    </form>
  )
}