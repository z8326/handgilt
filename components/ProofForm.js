'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']

export default function ProofForm({ artworkId, artistId }) {
  const router = useRouter()
  const [user, setUser] = useState(undefined)
  const [proof, setProof] = useState(undefined)
  const [files, setFiles] = useState([])
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user ?? null
      setUser(u)
      if (u && u.id === artistId) {
        const { data: row } = await supabase
          .from('proofs')
          .select('status')
          .eq('artwork_id', artworkId)
          .maybeSingle()
        setProof(row ?? null)
      }
    })
  }, [artworkId, artistId])

  if (!user || user.id !== artistId || proof === undefined) return null

  if (proof?.status === 'approved') return null
  if (proof?.status === 'pending')
    return (
      <div className="proof-box">
        <h3>Process Proof</h3>
        <p className="muted small">Your proof is under review. Approved pieces get the gold Process Proof badge.</p>
      </div>
    )
  if (proof?.status === 'rejected')
    return (
      <div className="proof-box">
        <h3>Process Proof</h3>
        <p className="muted small">We could not approve this proof. Email Handgilt@gmail.com and we will help.</p>
      </div>
    )

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    if (!files.length) return setMsg('Add at least one work-in-progress photo.')
    if (files.length > 4) return setMsg('Please choose up to 4 photos.')
    for (const f of files) {
      if (!TYPES.includes(f.type)) return setMsg('Please use JPG, PNG or WebP images.')
      if (f.size > 5 * 1024 * 1024) return setMsg('Each photo must be under 5 MB.')
    }
    setBusy(true)
    const urls = []
    for (let i = 0; i < files.length; i++) {
      const f = files[i]
      const ext = f.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '')
      const path = `${user.id}/proof-${artworkId}-${Date.now()}-${i}.${ext}`
      const up = await supabase.storage.from('artworks').upload(path, f)
      if (up.error) {
        setBusy(false)
        return setMsg('Upload failed: ' + up.error.message)
      }
      urls.push(supabase.storage.from('artworks').getPublicUrl(path).data.publicUrl)
    }
    const { error } = await supabase.from('proofs').insert({
      artwork_id: artworkId,
      artist_id: user.id,
      image_urls: urls,
      note: note.trim().slice(0, 300) || null,
    })
    setBusy(false)
    if (error) return setMsg('Could not submit your proof: ' + error.message)
    setProof({ status: 'pending' })
    router.refresh()
  }

  return (
    <form onSubmit={submit} className="proof-box">
      <h3>Add Process Proof</h3>
      <p className="muted small">
        Show how you made it: sketches, work in progress, or your tools and materials. Approved
        pieces earn the gold Process Proof badge.
      </p>
      <input
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => setFiles(Array.from(e.target.files || []))}
      />
      <textarea
        rows={2}
        maxLength={300}
        placeholder="Optional note about the photos"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <button className="btn" disabled={busy}>{busy ? 'Uploading...' : 'Submit Proof'}</button>
      {msg && <p className="msg">{msg}</p>}
    </form>
  )
}
