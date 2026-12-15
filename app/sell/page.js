'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function Sell() {
  const router = useRouter()
  const [user, setUser] = useState(undefined)
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [artType, setArtType] = useState('Physical')
  const [medium, setMedium] = useState('')
  const [saleType, setSaleType] = useState('buy_now')
  const [price, setPrice] = useState('')
  const [days, setDays] = useState('7')
  const [process, setProcess] = useState('')
  const [human, setHuman] = useState(false)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
  }, [])

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    if (!file) return setMsg('Add an image of your piece.')
    if (file.size > 5 * 1024 * 1024) return setMsg('That image is over 5 MB. Try a smaller file.')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
      return setMsg('Please use a JPG, PNG or WebP image.')
    if (!(Number(price) > 0)) return setMsg('Enter a price above zero.')
    if (process.trim().length < 15) return setMsg('Describe how you made it in a sentence or two.')
    if (!human) return setMsg('Confirm that the piece is human-made to list it.')

    setBusy(true)
    const ext = file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '')
    const path = `${user.id}/${Date.now()}.${ext}`
    const up = await supabase.storage.from('artworks').upload(path, file)
    if (up.error) {
      setBusy(false)
      return setMsg('Upload failed: ' + up.error.message)
    }
    const { data: pub } = supabase.storage.from('artworks').getPublicUrl(path)
    const { data: created, error } = await supabase.from('artworks').insert({
      artist_id: user.id,
      title: title.trim(),
      art_type: artType,
      medium: medium.trim() || null,
      process_note: process.trim(),
      image_url: pub.publicUrl,
      price_usd: Number(price),
      sale_type: saleType,
      auction_ends_at:
        saleType === 'auction'
          ? new Date(Date.now() + Number(days) * 86400000).toISOString()
          : null,
    }).select('id').single()
    setBusy(false)
    if (error) return setMsg('Could not save: ' + error.message)
    router.push(`/art/${created.id}`)
    router.refresh()
  }

  if (user === undefined) return <main className="form-page"><p>Loading...</p></main>
  if (user === null)
    return (
      <main className="form-page">
        <h1>Sell Your Art</h1>
        <p className="fee-line">You keep 85% of every sale. Handgilt’s fee is a flat 15%, with no monthly plan and no listing fees.</p>
        <p>You need an account to list a piece.</p>
        <Link className="btn" href="/signin">Sign In</Link>{' '}
        <Link className="btn" href="/signup">Sign Up</Link>
      </main>
    )

  const auction = saleType === 'auction'

  return (
    <main className="form-page wide">
      <h1>List A Piece</h1>
      <p className="fee-line">You keep 85% of every sale. Handgilt’s fee is a flat 15%, with no monthly plan and no listing fees.</p>
      <form onSubmit={submit}>
        <label htmlFor="file">Image (JPG, PNG or WebP, Up To 5 MB)</label>
        <input id="file" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0] || null)} />

        <label htmlFor="title">Title</label>
        <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />

        <label htmlFor="type">Type</label>
        <select id="type" value={artType} onChange={(e) => setArtType(e.target.value)}>
          <option>Physical</option>
          <option>Digital</option>
        </select>

        <label htmlFor="medium">Medium and Size</label>
        <input id="medium" placeholder="Oil on canvas, 50 × 70 cm" value={medium} onChange={(e) => setMedium(e.target.value)} />

        <label htmlFor="sale">How Do You Want To Sell It?</label>
        <select id="sale" value={saleType} onChange={(e) => setSaleType(e.target.value)}>
          <option value="buy_now">Buy Now (Fixed Price)</option>
          <option value="auction">Accept Bids (Auction)</option>
        </select>

        <label htmlFor="price">{auction ? 'Starting Bid (USD)' : 'Price (USD)'}</label>
        <input id="price" type="number" min="0" step="any" value={price} onChange={(e) => setPrice(e.target.value)} required />
        <p className="muted small">
          Set your price in US dollars. Buyers will be able to pay by card or with crypto.
        </p>

        {auction && (
          <>
            <label htmlFor="days">Auction Length</label>
            <select id="days" value={days} onChange={(e) => setDays(e.target.value)}>
              <option value="3">3 days</option>
              <option value="5">5 days</option>
              <option value="7">7 days</option>
              <option value="14">14 days</option>
            </select>
          </>
        )}

        <label htmlFor="process">How Did You Make It?</label>
        <textarea id="process" rows={3} placeholder="Tools, materials, and how long it took" value={process} onChange={(e) => setProcess(e.target.value)} />

        <label className="check">
          <input type="checkbox" checked={human} onChange={(e) => setHuman(e.target.checked)} />
          <span>I made this piece myself. It is not AI-generated, and I can show work-in-progress photos on request.</span>
        </label>

        <button className="btn" disabled={busy}>{busy ? 'Listing...' : 'List Piece'}</button>
        {msg && <p className="msg">{msg}</p>}
      </form>
    </main>
  )
}