import { stripe } from '@/lib/stripe'
import { supabaseAdmin, getUserFromRequest } from '@/lib/supabase-admin'

// Creates (or reuses) the signed-in artist's payout account and returns a
// one-time Stripe onboarding link.
export async function POST(request) {
  const user = await getUserFromRequest(request)
  if (!user) return Response.json({ error: 'Please sign in first.' }, { status: 401 })

  try {
    const { data: existing } = await supabaseAdmin
      .from('seller_accounts')
      .select('stripe_account_id')
      .eq('user_id', user.id)
      .maybeSingle()

    let accountId = existing?.stripe_account_id

    if (!accountId) {
      const account = await stripe.v2.core.accounts.create({
        contact_email: user.email,
        display_name: user.user_metadata?.display_name || user.email,
        dashboard: 'express',
        identity: { country: 'us' },
        defaults: {
          currency: 'usd',
          responsibilities: {
            fees_collector: 'application',
            losses_collector: 'application',
          },
        },
        configuration: {
          recipient: {
            capabilities: {
              stripe_balance: { stripe_transfers: { requested: true } },
            },
          },
        },
        metadata: { handgilt_user_id: user.id },
      })
      accountId = account.id

      const { error } = await supabaseAdmin
        .from('seller_accounts')
        .insert({ user_id: user.id, stripe_account_id: accountId })
      if (error) throw new Error(error.message)
    }

    const origin = request.nextUrl.origin
    const link = await stripe.v2.core.accountLinks.create({
      account: accountId,
      use_case: {
        type: 'account_onboarding',
        account_onboarding: {
          refresh_url: `${origin}/get-paid`,
          return_url: `${origin}/get-paid?returned=1`,
        },
      },
    })

    return Response.json({ url: link.url })
  } catch (err) {
    console.error('Stripe connect error:', err)
    return Response.json(
      {
        error:
          process.env.NODE_ENV === 'production'
            ? 'Could not start payout setup. Please try again.'
            : `Stripe said: ${err.message}`,
      },
      { status: 500 }
    )
  }
}
