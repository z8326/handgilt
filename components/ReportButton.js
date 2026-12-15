'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const REASONS = ['AI-Generated', 'Stolen Or Copied', 'Inappropriate', 'Scam Or Spam', 'Other']

export default function ReportButton({ artworkId, artistId }) {
  const [user, setUser] = useState(undefined)
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState(REASONS[0])
  const [details, setDetails] = useState('')
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
  }, [])

  if (user === undefined) return null
  if (user && user.id === artistId) return null
  if (done) return <p className="muted small">Thank you. We will review this piece.</p>

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    setBusy(true)
    const { error } = await supabase.from('reports').insert({
      artwork_id: artworkId,
      reporter_id: user.id,
      reason,
      details: details.trim().slice(0, 1000) || null,
    })
    setBusy(false)
    if (error)
      return setMsg(
        error.code === '23505'
          ? 'You have already reported this piece.'
          : 'Could not send your report. Please try again.'
      )
    setDone(true)
  }

  if (!user)
    return (
      <p className="muted small">
        <a href="/signin" style={{ textDecoration: 'underline' }}>Sign in</a> to report this piece.
      </p>
    )

  return (
    <div className="report">
      {!open ? (
        <button type="button" className="linklike muted small" onClick={() => setOpen(true)}>
          Report This Piece
        </button>
      ) : (
        <form onSubmit={submit} className="review-form">
          <h3>Report This Piece</h3>
          <select value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Reason">
            {REASONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <textarea
            rows={3}
            maxLength={1000}
            placeholder="Anything we should know? Links help."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
          <button className="btn" disabled={busy}>{busy ? 'Sending...' : 'Send Report'}</button>{' '}
          <button type="button" className="linklike muted small" onClick={() => setOpen(false)}>Cancel</button>
          {msg && <p className="msg">{msg}</p>}
        </form>
      )}
    </div>
  )
}
