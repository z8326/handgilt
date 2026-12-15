import { stripe } from '@/lib/stripe'
import { fulfillSession } from '@/lib/fulfill'

// Stripe calls this URL when a payment finishes, even if the buyer closed the tab.
export async function POST(request) {
  const signature = request.headers.get('stripe-signature')
  const body = await request.text()

  let event
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    console.error('Webhook signature check failed:', err.message)
    return new Response('Invalid signature', { status: 400 })
  }

  try {
    if (
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded'
    ) {
      await fulfillSession(event.data.object.id)
    }
  } catch (err) {
    console.error('Webhook fulfillment error:', err)
    return new Response('Fulfillment failed', { status: 500 }) // Stripe will retry
  }

  return new Response('ok', { status: 200 })
}
