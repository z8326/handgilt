import { Manrope } from 'next/font/google'
import Link from 'next/link'
import AuthLinks from '@/components/AuthLinks'
import './globals.css'

const manrope = Manrope({ subsets: ['latin'] })

export const metadata = {
  title: 'Handgilt – Original Human-Made Art, Bought With Crypto',
  description:
    'Original human-made art, physical and digital, sold for crypto. No AI art.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={manrope.className}>
        <div className="wrap">
          <header className="site-header">
            <Link href="/" className="logo">HANDGILT</Link>
            <nav>
              <Link href="/">Gallery</Link>
              <Link href="/#leaders">Leaderboards</Link>
            </nav>
            <span className="spacer" />
            <div className="auth">
              <AuthLinks />
            </div>
          </header>
          {children}
          <footer className="site-footer">© 2026 Handgilt</footer>
        </div>
      </body>
    </html>
  )
}