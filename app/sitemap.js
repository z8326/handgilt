import { connection } from 'next/server'
import { supabase } from '@/lib/supabase'

const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://handgilt.vercel.app'

// Built fresh on each request, so new art and artists show up for Google
// without waiting for a redeploy.
export default async function sitemap() {
  await connection()

  const pages = ['', '/terms', '/privacy', '/refunds'].map((p) => ({
    url: `${base}${p}`,
  }))

  let art = []
  let artists = []
  try {
    const { data } = await supabase.from('artworks').select('id, artist_id, created_at')
    art = (data || []).map((a) => ({
      url: `${base}/art/${a.id}`,
      lastModified: a.created_at,
    }))
    // One entry per artist, dated by their newest piece.
    const newest = new Map()
    for (const a of data || []) {
      if (!a.artist_id) continue
      const prev = newest.get(a.artist_id)
      if (!prev || a.created_at > prev) newest.set(a.artist_id, a.created_at)
    }
    artists = [...newest].map(([id, when]) => ({
      url: `${base}/artist/${id}`,
      lastModified: when,
    }))
  } catch {}

  return [...pages, ...art, ...artists]
}
