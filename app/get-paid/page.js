import GetPaid from '@/components/GetPaid'

export const metadata = { title: 'Get Paid – Handgilt' }

export default function GetPaidPage() {
  return (
    <main className="legal">
      <h1>Get Paid</h1>
      <p className="muted">Payouts are handled securely by Stripe.</p>
      <GetPaid />
    </main>
  )
}
