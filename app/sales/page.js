import Sales from '@/components/Sales'
import OffersList from '@/components/OffersList'

export const metadata = { title: 'My Sales – Handgilt' }

export default function SalesPage() {
  return (
    <main className="legal">
      <h1>My Sales</h1>
      <p className="muted">Where to ship your sold art, what you have bought, and your offers.</p>
      <Sales />
      <OffersList />
    </main>
  )
}
