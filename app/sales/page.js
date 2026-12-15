import Sales from '@/components/Sales'

export const metadata = { title: 'My Sales – Handgilt' }

export default function SalesPage() {
  return (
    <main className="legal">
      <h1>My Sales</h1>
      <p className="muted">Where to ship your sold art, and what you have bought.</p>
      <Sales />
    </main>
  )
}
