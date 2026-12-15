import { supabaseAdmin } from '@/lib/supabase-admin'
import { releaseOrder } from '@/lib/release'

// Daily job. Pays artists for physical orders that were shipped 7+ days ago and
// that the buyer never disputed or confirmed. Vercel Cron calls this with
// "Authorization: Bearer <CRON_SECRET>".
const HOLD_DAYS = 7

export async function GET(request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`)
    return new Response('Unauthorized', { status: 401 })

  const cutoff = new Date(Date.now() - HOLD_DAYS * 86400000).toISOString()
  const { data: due } = await supabaseAdmin
    .from('orders')
    .select('id')
    .is('released_at', null)
    .not('shipped_at', 'is', null)
    .lt('shipped_at', cutoff)

  let released = 0
  for (const o of due || []) {
    try {
      const r = await releaseOrder(o.id)
      if (r.ok) released++
    } catch (err) {
      console.error('Cron release failed for order', o.id, err)
    }
  }
  return Response.json({ checked: due?.length || 0, released })
}
