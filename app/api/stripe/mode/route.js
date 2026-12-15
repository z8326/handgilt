// TEMPORARY: reports only whether the Stripe key is test or live. Delete after checking.
export async function GET() {
  const k = process.env.STRIPE_SECRET_KEY || ''
  const p = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''
  return Response.json({
    secret: k.startsWith('sk_test_') ? 'test' : k.startsWith('sk_live_') ? 'LIVE' : k ? 'other' : 'missing',
    publishable: p.startsWith('pk_test_') ? 'test' : p.startsWith('pk_live_') ? 'LIVE' : p ? 'other' : 'missing',
  })
}
