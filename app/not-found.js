import Link from 'next/link'

export const metadata = { title: 'Page Not Found – Handgilt' }

export default function NotFound() {
  return (
    <main className="legal">
      <p className="eyebrow">Error 404</p>
      <h1>This Page Is Not On The Wall.</h1>
      <p className="muted">The page you are looking for does not exist, or the piece has been removed.</p>
      <p style={{ marginTop: 28 }}>
        <Link className="btn solid" href="/">Back To The Gallery</Link>
      </p>
    </main>
  )
}
