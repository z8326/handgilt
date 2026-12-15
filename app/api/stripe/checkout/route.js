import { stripe } from '@/lib/stripe'
import { supabaseAdmin, getUserFromRequest } from '@/lib/supabase-admin'
import { auctionPayer } from '@/lib/auction'
import { offerStillPayable } from '@/lib/offers'

// Starts a checkout for one artwork: Buy Now, or paying for a won auction.
// Returns a Stripe Checkout URL.
export async function POST(request) {
  const user = await getUserFromRequest(request)
  if (!user) return Response.json({ error: 'Please sign in to buy.' }, { status: 401 })

  try {
    const { artworkId, offerId } = await request.json()

    const { data: art } = await supabaseAdmin
      .from('artworks')
      .select('id, artist_id, title, image_url, price_usd, sale_type, status, art_type, auction_ends_at')
      .eq('id', artworkId)
      .maybeSingle()

    if (!art) return Response.json({ error: 'That piece was not found.' }, { status: 404 })

    // Buy Now uses the listed price. An auction uses the eligible bidder's top bid.
    let priceUsd = Number(art.price_usd)
    if (art.sale_type === 'auction') {
      const { data: bids } = await supabaseAdmin
        .from('bids')
        .select('bidder_id, amount_usd')
        .eq('artwork_id', art.id)
      const payer = auctionPayer(bids, art.auction_ends_at)
      if (!payer || payer.bidderId !== user.id)
        return Response.json(
          { error: 'Only the winning bidder can pay for this auction right now.' },
          { status: 403 }
        )
      priceUsd = payer.amount
    } else if (art.sale_type !== 'buy_now') {
      return Response.json({ error: 'This piece is not for sale.' }, { status: 400 })
    } else if (offerId) {
      // Paying an accepted offer: the price is the offer amount.
      const { data: offer } = await supabaseAdmin
        .from('offers')
        .select('id, artwork_id, buyer_id, amount_usd, status, responded_at')
        .eq('id', offerId)
        .maybeSingle()
      if (
        !offer ||
        offer.buyer_id !== user.id ||
        String(offer.artwork_id) !== String(art.id) ||
        !offerStillPayable(offer)
      )
        return Response.json(
          { error: 'That offer is not available to pay. It may have expired.' },
          { status: 403 }
        )
      priceUsd = Number(offer.amount_usd)
    }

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

    const cents = Math.round(priceUsd * 100)
    if (!(cents >= 50))
      return Response.json({ error: 'The price is too low to pay by card.' }, { status: 400 })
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
