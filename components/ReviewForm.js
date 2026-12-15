'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function ReviewForm({ artworkId, artistId }) {
  const router = useRouter()
  const [user, setUser] = useState(undefined)
  const [rating, setRating] = useState(0)
  const [body, setBody] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
  }, [])

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    if (!rating) return setMsg('Choose a star rating first.')
    setBusy(true)
    const { error } = await supabase.from('reviews').insert({
      artwork_id: artworkId,
      reviewer_id: user.id,
      rating,
      body: body.trim() || null,
    })
    setBusy(false)
    if (error)
      return setMsg(
        error.code === '23505'
          ? 'You have already reviewed this piece.'
          : 'Could not post your review. You cannot review your own work.'
      )
    setRating(0)
    setBody('')
    router.refresh()
  }

  if (user === undefined) return null
  if (user === null)
    return <Link className="btn" href="/account">Sign In To Review</Link>
  if (user.id === artistId)
    return <p className="muted">You cannot review your own work.</p>

  return (
    <form onSubmit={submit} className="review-form">
      <h3>Rate This Piece</h3>
      <div className="rate">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" className={n <= rating ? 'on' : ''} onClick={() => setRating(n)} aria-label={`${n} stars`}>★</button>
        ))}
      </div>
      <textarea rows={3} placeholder="What stood out to you?" value={body} onChange={(e) => setBody(e.target.value)} />
      <button className="btn" disabled={busy}>{busy ? 'Posting...' : 'Post Review'}</button>
      {msg && <p className="msg">{msg}</p>}
    </form>
  )
}