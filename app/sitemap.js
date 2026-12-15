import { supabase } from '@/lib/supabase'

const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://handgilt.vercel.app'

export default async function sitemap() {
  const pages = ['', '/terms', '/privacy', '/refunds'].map((p) => ({
    url: `${base}${p}`,
  }))

  let art = []
  try {
    const { data } = await supabase.from('artworks').select('id, created_at')
    art = (data || []).map((a) => ({
      url: `${base}/art/${a.id}`,
      lastModified: a.created_at,
    }))
  } catch {}

  return [...pages, ...art]
}
