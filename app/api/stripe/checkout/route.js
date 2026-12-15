import { stripe } from '@/lib/stripe'
import { supabaseAdmin, getUserFromRequest } from '@/lib/supabase-admin'

// Starts a Buy Now checkout for one artwork. Returns a Stripe Checkout URL.
export async function POST(request) {
  const user = await getUserFromRequest(request)
  if (!user) return Response.json({ error: 'Please sign in to buy.' }, { status: 401 })

  try {
    const { artworkId } = await request.json()

    const { data: art } = await supabaseAdmin
      .from('artworks')
      .select('id, artist_id, title, image_url, price_usd, sale_type, status, art_type')
      .eq('id', artworkId)
      .maybeSingle()

    if (!art) return Response.json({ error: 'That piece was not found.' }, { status: 404 })
    if (art.sale_type !== 'buy_now')
      return Response.json({ error: 'This piece is sold by auction.' }, { status: 400 })
    if (art.status !== 'available')
      return Response.json({ error: 'This piece is no longer available.' }, { status: 400 })
    if (art.artist_id === user.id)
      return Response.json({ error: 'You cannot buy your own art.' }, { status: 400 })

    const { data: seller } = await supabaseAdmin
      .from('seller_accounts')
      .select('stripe_account_id')
      .eq('user_id', art.artist_id)
      .maybeSingle()
    if (!seller)
      return Response.json(
        { error: 'This artist has not set up payouts yet.' },
        { status: 400 }
      )

    const cents = Math.round(Number(art.price_usd) * 100)
    const origin = request.nextUrl.origin

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: cents,
            product_data: {
              name: art.title,
              images: art.image_url ? [art.image_url] : undefined,
            },
          },
        },
      ],
      // Handgilt collects the payment. The artist's share is sent later (after
      // delivery for physical pieces) by lib/release.js.
      payment_intent_data: { transfer_group: `artwork_${art.id}` },
      // Physical pieces need a delivery address; digital pieces do not.
      ...(String(art.art_type).toLowerCase() === 'physical'
        ? {
            shipping_address_collection: { allowed_countries: ['US'] },
            phone_number_collection: { enabled: true },
          }
        : {}),
      metadata: { artwork_id: String(art.id), buyer_id: user.id },
      custom_text: {
        submit: { message: 'All sales are final. See our Refund Policy for exceptions.' },
      },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/art/${art.id}`,
    })

    return Response.json({ url: session.url })
  } catch (err) {
    console.error('Checkout error:', err)
    return Response.json(
      {
        error:
          process.env.NODE_ENV === 'production'
            ? 'Could not start checkout. Please try again.'
            : `Stripe said: ${err.message}`,
      },
      { status: 500 }
    )
  }
}
