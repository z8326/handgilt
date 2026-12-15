import { Archivo, Manrope } from 'next/font/google'
import Link from 'next/link'
import AuthLinks from '@/components/AuthLinks'
import './globals.css'

const head = Archivo({ subsets: ['latin'], variable: '--font-head' })
const body = Manrope({ subsets: ['latin'], variable: '--font-body' })

export const metadata = {
  title: 'Handgilt – Original Human-Made Art, Bought With Crypto',
  description:
    'Original human-made art, physical and digital, sold for crypto. No AI art.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${head.variable} ${body.variable}`}>
        <header className="site-header">
          <div className="inner head">
            <Link href="/" className="logo">HANDGILT</Link>
            <nav>
              <Link href="/#gallery">Gallery</Link>
              <Link href="/#leaders">Leaderboards</Link>
              <Link href="/#about">About</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/privacy">Privacy</Link>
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
              <p>Original art. Human-made. Bought with crypto.</p>
            </div>
            <div className="foot-links">
              <Link href="/terms">Terms</Link>
              <Link href="/privacy">Privacy</Link>
            </div>
            <p>© 2026 Handgilt. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  )
}