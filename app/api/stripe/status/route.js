import { stripe } from '@/lib/stripe'
import { supabaseAdmin, getUserFromRequest } from '@/lib/supabase-admin'

// Tells the signed-in artist whether payouts are set up and ready.
export async function GET(request) {
  const user = await getUserFromRequest(request)
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })

  try {
    const { data } = await supabaseAdmin
      .from('seller_accounts')
      .select('stripe_account_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (!data) return Response.json({ state: 'none' })

    const account = await stripe.v2.core.accounts.retrieve(data.stripe_account_id, {
      include: ['configuration.recipient'],
    })
    const status =
      account.configuration?.recipient?.capabilities?.stripe_balance?.stripe_transfers?.status
    return Response.json({ state: status === 'active' ? 'ready' : 'pending' })
  } catch (err) {
    console.error('Stripe status error:', err)
    return Response.json({ error: 'Could not check payout status.' }, { status: 500 })
  }
}
