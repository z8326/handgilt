import { stripe } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase-admin'

// Sends the artist's share of an order from Handgilt to the artist.
// Safe to call twice: the order is claimed first, and Stripe is given an idempotency key.
export async function releaseOrder(orderId) {
  const { data: claimed } = await supabaseAdmin
    .from('orders')
    .update({ released_at: new Date().toISOString() })
    .eq('id', orderId)
    .is('released_at', null)
    .select('id, artwork_id, stripe_charge_id, seller_amount_usd, artworks(artist_id)')
    .maybeSingle()

  if (!claimed) return { ok: false, reason: 'already-released-or-missing' }

  const undo = () =>
    supabaseAdmin.from('orders').update({ released_at: null }).eq('id', orderId)

  try {
    if (!claimed.stripe_charge_id || claimed.seller_amount_usd == null) {
      await undo()
      return { ok: false, reason: 'no-charge-recorded' }
    }

    // Do not pay out money that was refunded or is under dispute.
    const charge = await stripe.charges.retrieve(claimed.stripe_charge_id)
    if (charge.refunded || charge.disputed) {
      await undo()
      return { ok: false, reason: 'refunded-or-disputed' }
    }

    const { data: seller } = await supabaseAdmin
      .from('seller_accounts')
      .select('stripe_account_id')
      .eq('user_id', claimed.artworks.artist_id)
      .maybeSingle()
    if (!seller) {
      await undo()
      return { ok: false, reason: 'no-seller-account' }
    }

    const transfer = await stripe.transfers.create(
      {
        amount: Math.round(Number(claimed.seller_amount_usd) * 100),
        currency: 'usd',
        destination: seller.stripe_account_id,
        source_transaction: claimed.stripe_charge_id,
        transfer_group: `artwork_${claimed.artwork_id}`,
      },
      { idempotencyKey: `release_${orderId}` }
    )

    await supabaseAdmin.from('orders').update({ transfer_id: transfer.id }).eq('id', orderId)
    return { ok: true, transferId: transfer.id }
  } catch (err) {
    await undo()
    throw err
  }
}
