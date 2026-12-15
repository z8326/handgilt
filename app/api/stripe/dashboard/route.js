import { stripe } from '@/lib/stripe'
import { supabaseAdmin, getUserFromRequest } from '@/lib/supabase-admin'

// Returns a one-time link to the artist's Stripe Express dashboard
// (balance, payouts, bank details).
export async function POST(request) {
  const user = await getUserFromRequest(request)
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })

  try {
    const { data } = await supabaseAdmin
      .from('seller_accounts')
      .select('stripe_account_id')
      .eq('user_id', user.id)
      .maybeSingle()
    if (!data) return Response.json({ error: 'Set up payouts first.' }, { status: 400 })

    const link = await stripe.v2.core.accountLinks.create({
      account: data.stripe_account_id,
      use_case: {
        type: 'account_dashboard',
        account_dashboard: { refresh_url: `${request.nextUrl.origin}/get-paid` },
      },
    })
    return Response.json({ url: link.url })
  } catch (err) {
    console.error('Dashboard link error:', err)
    return Response.json(
      {
        error:
          process.env.NODE_ENV === 'production'
            ? 'Could not open the payout dashboard.'
            : `Stripe said: ${err.message}`,
      },
      { status: 500 }
    )
  }
}
