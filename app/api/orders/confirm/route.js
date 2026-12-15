import { supabaseAdmin, getUserFromRequest } from '@/lib/supabase-admin'
import { releaseOrder } from '@/lib/release'

// The buyer confirms the piece arrived, which releases the artist's payout.
export async function POST(request) {
  const user = await getUserFromRequest(request)
  if (!user) return Response.json({ error: 'Please sign in.' }, { status: 401 })

  try {
    const { orderId } = await request.json()
    const { data: order } = await supabaseAdmin
      .from('orders')
      .select('id, buyer_id, shipped_at')
      .eq('id', orderId)
      .maybeSingle()

    if (!order || order.buyer_id !== user.id)
      return Response.json({ error: 'Order not found.' }, { status: 404 })
    if (!order.shipped_at)
      return Response.json({ error: 'The artist has not marked this as shipped yet.' }, { status: 400 })

    await supabaseAdmin
      .from('orders')
      .update({ delivered_at: new Date().toISOString() })
      .eq('id', order.id)
      .is('delivered_at', null)

    const result = await releaseOrder(order.id)
    return Response.json({ ok: true, released: result.ok })
  } catch (err) {
    console.error('Confirm delivery error:', err)
    return Response.json({ error: 'Could not confirm delivery. Please try again.' }, { status: 500 })
  }
}
