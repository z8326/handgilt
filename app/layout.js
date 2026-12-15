import { Cormorant_Garamond, Manrope } from 'next/font/google'
import Link from 'next/link'
import Script from 'next/script'
import AuthLinks from '@/components/AuthLinks'
import Snow from '@/components/Snow'
import './globals.css'

const head = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-head',
})
const body = Manrope({ subsets: ['latin'], variable: '--font-body' })

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://handgilt.vercel.app'
const title = 'Handgilt – Sell Your Original Art, Paid Your Way'
const description =
  'Sell original human-made art, physical and digital. Set your price in dollars and get paid by card or crypto. No AI art.'

export const metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: {
    title,
    description,
    siteName: 'Handgilt',
    type: 'website',
    images: [{ url: '/hero.jpg', alt: 'Aristotle With A Bust Of Homer, Rembrandt, 1653' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/hero.jpg'] },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${head.variable} ${body.variable}`}>
        <Snow />
        <header className="site-header">
          <div className="inner head">
            <Link href="/" className="logo">HANDGILT</Link>
            <nav>
              <Link href="/#gallery">Gallery</Link>
              <Link href="/#leaders">Leaderboards</Link>
              <Link href="/#about">About</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/refunds">Refunds</Link>
            </nav>
            <span className="spacer" />
            <div className="auth">
              <AuthLinks />
            </div>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="inner foot">
            <div>
              <span className="logo">HANDGILT</span>
              <p>Original art. Human-made. Paid your way.</p>
            </div>
            <div className="foot-links">
              <Link href="/terms">Terms</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/refunds">Refunds</Link>
            </div>
            <p>© 2026 Handgilt. All rights reserved.</p>
          </div>
        </footer>
        {/* Cloudflare Web Analytics: free visit counts. Only on the live site,
            so local testing doesn't count as visits. The token is public. */}
        {process.env.VERCEL_ENV === 'production' && (
          <Script
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon='{"token": "c18a0bdbac754852866d8881b365ad16"}'
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  )
}