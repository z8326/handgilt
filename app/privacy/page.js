export const metadata = { title: 'Privacy Policy – Handgilt' }

export default function Privacy() {
  return (
    <main className="legal">
      <h1>Privacy Policy</h1>
      <p className="muted">Last updated: December 2026</p>

      <h2>What We Collect</h2>
      <ul>
        <li>Account details: your email, display name, and password. Passwords are stored in a protected, scrambled form.</li>
        <li>Content you post: images, descriptions, prices, ratings, and reviews.</li>
        <li>Technical data: such as your IP address, device, and pages visited, collected by our hosting and security tools.</li>
      </ul>

      <h2>How We Use It</h2>
      <p>
        To run the site, show listings, ratings, and leaderboards, keep Handgilt
        safe from abuse, contact you about your account, and improve the
        service.
      </p>

      <h2>What Is Public</h2>
      <p>
        Your display name, your listings, and your reviews are visible to
        everyone. Your email address is never shown publicly.
      </p>

      <h2>Who We Share It With</h2>
      <p>
        We use service providers to run Handgilt, including Supabase (accounts,
        database, and image storage) and Vercel (hosting). When we add payments,
        email sending, or advertising, those providers will receive only what
        they need, and we will update this page. We do not sell your email
        address or account details.
      </p>

      <h2>Cookies</h2>
      <p>
        We use cookies and similar storage to keep you signed in and keep the
        site secure. If we add advertising, we will update this policy and ask
        for consent where the law requires it.
      </p>

      <h2>Your Choices</h2>
      <p>
        You can ask us to delete your account, correct your information, or
        send you a copy of what we hold. Email us at [your contact email].
      </p>

      <h2>Security</h2>
      <p>
        We take reasonable steps to protect your information, but no website
        can promise perfect security.
      </p>

      <h2>Age</h2>
      <p>Handgilt is for people 18 and older.</p>

      <h2>Changes And Contact</h2>
      <p>
        We may update this policy and will post the new version here. Questions:
        [your contact email].
      </p>
    </main>
  )
}