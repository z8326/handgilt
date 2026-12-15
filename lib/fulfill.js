import { stripe, PLATFORM_FEE_PERCENT } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { releaseOrder } from '@/lib/release'

// Records a paid Checkout Session as an order and marks the art sold.
// Digital pieces are paid out to the artist at once. Physical pieces are held
// until delivery (see lib/release.js and the cron job).
// Safe to call more than once for the same session.
export async function fulfillSession(sessionId) {
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ['payment_intent'],
  })
  if (session.payment_status !== 'paid') return { ok: false, reason: 'unpaid' }

  const artworkId = session.metadata?.artwork_id
  const buyerId = session.metadata?.buyer_id
  if (!artworkId || !buyerId) return { ok: false, reason: 'missing-metadata' }

  const cents = session.amount_total ?? 0
  const feeCents = Math.round((cents * PLATFORM_FEE_PERCENT) / 100)
  const chargeId =
    typeof session.payment_intent?.latest_charge === 'string'
      ? session.payment_intent.latest_charge
      : session.payment_intent?.latest_charge?.id

  const ship = session.collected_information?.shipping_details
  const physical = Boolean(ship?.address)

  const { data: order, error } = await supabaseAdmin
    .from('orders')
    .insert({
      artwork_id: artworkId,
      buyer_id: buyerId,
      stripe_session_id: session.id,
      stripe_charge_id: chargeId ?? null,
      amount_usd: cents / 100,
      fee_usd: feeCents / 100,
      seller_amount_usd: (cents - feeCents) / 100,
      is_physical: physical,
      ship_name: ship?.name ?? null,
      ship_address: ship?.address ?? null,
      ship_phone: session.customer_details?.phone ?? null,
      buyer_email: session.customer_details?.email ?? null,
    })
    .select('id')
    .maybeSingle()
  if (error && error.code !== '23505') throw new Error(error.message)

  const { error: upErr } = await supabaseAdmin
    .from('artworks')
    .update({ status: 'sold' })
    .eq('id', artworkId)
  if (upErr) throw new Error(upErr.message)

  // Digital art is delivered instantly, so the artist is paid right away.
  if (order && !physical) {
    try {
      await releaseOrder(order.id)
    } catch (err) {
      console.error('Digital payout failed (the daily job will retry):', err)
    }
  }

  return { ok: true, artworkId }
}
