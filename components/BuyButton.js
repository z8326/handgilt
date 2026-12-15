'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function BuyButton({ artworkId, price, label = 'Buy Now', offerId }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function buy() {
    setBusy(true)
    setError('')
    const { data } = await supabase.auth.getSession()
    if (!data.session) {
      setError('signin')
      setBusy(false)
      return
    }
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({ artworkId, offerId }),
      })
      const d = await res.json()
      if (!res.ok || !d.url) throw new Error(d.error || 'Something went wrong.')
      window.location.href = d.url
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <div>
      <button className="btn" onClick={buy} disabled={busy}>
        {busy ? 'Opening Checkout…' : `${label} · ${price}`}
      </button>
      <p className="muted small">Pay by card. All sales are final — see our <Link href="/refunds">Refund Policy</Link>.</p>
      {error === 'signin' && (
        <p className="error">Please <Link href="/signin">sign in</Link> to buy.</p>
      )}
      {error && error !== 'signin' && <p className="error">{error}</p>}
    </div>
  )
}
