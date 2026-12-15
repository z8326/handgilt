import { Suspense } from 'react'
import { connection } from 'next/server'
import Link from 'next/link'
import { fulfillSession } from '@/lib/fulfill'
import { supabaseAdmin } from '@/lib/supabase-admin'

export const metadata = { title: 'Order Confirmed – Handgilt' }

const usd = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2 })

async function Result({ searchParams }) {
  const { session_id } = await searchParams
  await connection()

  let result = { ok: false }
  let order = null
  if (session_id) {
    try {
      result = await fulfillSession(session_id)
      if (result.ok) {
        const { data } = await supabaseAdmin
          .from('orders')
          .select('id, amount_usd, created_at, is_physical, ship_address, buyer_email, artworks(title)')
          .eq('stripe_session_id', session_id)
          .maybeSingle()
        order = data
      }
    } catch (err) {
      console.error('Fulfillment error:', err)
    }
  }

  if (!result.ok)
    return (
      <>
        <h1>We Could Not Confirm Your Payment</h1>
        <p>If you were charged, please email Handgilt@gmail.com and we will sort it out.</p>
        <p><Link href="/">Back to the gallery</Link></p>
      </>
    )

  const a = order?.ship_address
  return (
    <>
      <h1>Order Confirmed</h1>
      <p>Thank you. Your payment went through. Keep this page as your receipt.</p>
      {order && (
        <div className="receipt">
          <dl>
            <dt>Item</dt>
            <dd>{order.artworks?.title}</dd>
            <dt>Total Paid</dt>
            <dd>{usd(order.amount_usd)}</dd>
            <dt>Date</dt>
            <dd>{new Date(order.created_at).toLocaleDateString('en-US', { dateStyle: 'long' })}</dd>
            <dt>Order Number</dt>
            <dd>{String(order.id).slice(0, 8).toUpperCase()}</dd>
            {order.buyer_email && (<><dt>Email</dt><dd>{order.buyer_email}</dd></>)}
            <dt>Delivery</dt>
            <dd>
              {order.is_physical
                ? `Ships to ${a?.city}, ${a?.state}. The artist will add tracking, and you can follow it under My Sales.`
                : 'Digital piece.'}
            </dd>
          </dl>
        </div>
      )}
      <p className="muted small">
        All sales are final, with the exceptions in our <Link href="/refunds">Refund Policy</Link>.
        Once your piece arrives, press <b>I Received It</b> on your My Sales page so the artist gets paid.
      </p>
      <p>
        <Link href="/sales">My Sales &amp; Purchases</Link> · <Link href="/">Back to the gallery</Link>
      </p>
    </>
  )
}

export default function Success({ searchParams }) {
  return (
    <main className="legal">
      <Suspense fallback={<p className="muted">Confirming your payment…</p>}>
        <Result searchParams={searchParams} />
      </Suspense>
    </main>
  )
}
