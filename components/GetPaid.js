'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function GetPaid() {
  const [session, setSession] = useState(undefined)
  const [state, setState] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null))
  }, [])

  useEffect(() => {
    if (!session) return
    fetch('/api/stripe/status', {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then((d) => (d.error ? setError(d.error) : setState(d.state)))
      .catch(() => setError('Could not check payout status.'))
  }, [session])

  async function start() {
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/stripe/connect', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      const d = await res.json()
      if (!res.ok || !d.url) throw new Error(d.error || 'Something went wrong.')
      window.location.href = d.url
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  async function openDashboard() {
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/stripe/dashboard', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      const d = await res.json()
      if (!res.ok || !d.url) throw new Error(d.error || 'Something went wrong.')
      window.location.href = d.url
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  if (session === undefined) return <p className="muted">Loading…</p>

  if (!session)
    return (
      <p>
        Please <Link href="/signin">sign in</Link> to set up payouts.
      </p>
    )

  return (
    <div>
      {state === 'ready' && <p><strong>Payouts Are Set Up.</strong> You are ready to get paid when your art sells.</p>}
      {state === 'pending' && <p>Your payout setup is not finished yet. Continue to complete it.</p>}
      {state === 'none' && <p>Connect a payout account so you can receive money when your art sells. Handgilt keeps 15% of each sale.</p>}
      {error && <p className="error">{error}</p>}
      {state === 'ready' && (
        <>
          <p className="muted">
            Digital sales are paid out right away. For physical pieces, your share is
            released once the buyer confirms delivery, or 7 days after you add a tracking number.
          </p>
          <button className="btn" onClick={openDashboard} disabled={busy}>
            {busy ? 'Opening…' : 'View Payout Dashboard'}
          </button>
        </>
      )}
      {state !== 'ready' && state !== null && (
        <button className="btn" onClick={start} disabled={busy}>
          {busy ? 'Opening Stripe…' : state === 'pending' ? 'Continue Setup' : 'Set Up Payouts'}
        </button>
      )}
    </div>
  )
}
