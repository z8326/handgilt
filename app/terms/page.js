export const metadata = { title: 'Terms Of Service – Handgilt' }

const live = process.env.NEXT_PUBLIC_CHECKOUT_LIVE === 'true'

export default function Terms() {
  return (
    <main className="legal">
      <h1>Terms Of Service</h1>
      <p className="muted">Last updated: December 2026</p>

      <h2>1. About Handgilt</h2>
      <p>
        Handgilt is an online gallery where artists list original,
        human-made art and the community rates and reviews it. By using the site, you agree
        to these terms. If you do not agree, please do not use it.
      </p>

      <h2>2. Who Can Use It</h2>
      <p>You must be at least 18 years old to create an account.</p>

      <h2>3. Your Account</h2>
      <p>
        Give accurate information when you sign up and keep your password
        secure. You are responsible for everything that happens under your
        account. One person may not run multiple accounts to manipulate ratings
        or leaderboards.
      </p>

      <h2>4. Human-Made Art Only</h2>
      <p>
        You may only list art that you made yourself. AI-generated art, work
        made by someone else, and stolen or copied work are not allowed. We may
        ask for process photos or other proof, and we may remove listings or
        accounts that break this rule.
      </p>

      <h2>5. Your Content</h2>
      <p>
        You keep ownership of everything you post. You give us a non-exclusive,
        worldwide, royalty-free license to host, display, and promote your
        listings and reviews on Handgilt and in our marketing. You promise that
        you have the right to post what you upload.
      </p>

      <h2>6. What You May Not Do</h2>
      <ul>
        <li>Post anything illegal or that infringes someone else’s rights.</li>
        <li>Post hateful, harassing, or sexually explicit content.</li>
        <li>Post fake, paid, or self-written reviews, or manipulate ratings.</li>
        <li>Spam, scrape, or use bots on the site.</li>
        <li>Try to break or bypass the security of the site.</li>
      </ul>

      <h2>7. Reviews And Ratings</h2>
      <p>
        Reviews must reflect your honest opinion of a piece. You cannot review
        your own work. We may remove reviews that break these terms.
      </p>

      <h2>8. Buying And Selling</h2>
      {live ? (
        <>
          <p>
            Buyers pay at checkout by card or with crypto. Prices are set by
            artists and charged in US dollars. Payments are processed by
            Stripe, and artists must finish Stripe’s payout setup to be paid.
            Handgilt keeps a platform fee from each sale, currently 15% of the
            sale price, and the rest goes to the artist.
          </p>
          <p>
            To protect buyers, we hold the artist’s payout until delivery is
            confirmed. Digital pieces are released right away. Physical pieces
            are released when the buyer confirms they received the piece, or 7
            days after the artist adds a tracking number, whichever comes first.
            We may delay or withhold a payout if a sale is refunded, disputed,
            or reported.
          </p>
          <p>
            All sales are final, subject to the exceptions in our{' '}
            <a href="/refunds">Refund Policy</a>. Auction bids are not payments
            and do not create an obligation to buy until checkout for auctions
            opens.
          </p>
        </>
      ) : (
        <p>
          Checkout is not available yet. When it launches, buyers will be able
          to pay by card or with crypto, and additional terms covering fees,
          payments, and delivery will apply. All sales are final, subject to the
          exceptions in our <a href="/refunds">Refund Policy</a>. Bids placed
          before checkout launches are not payments and do not create an
          obligation to buy.
        </p>
      )}

      <h2>9. Reports And Removal</h2>
      <p>
        Anyone can report a listing or review. We may remove content or suspend
        accounts at our discretion, with or without notice, if we believe these
        terms have been broken.
      </p>

      <h2>10. Copyright Complaints</h2>
      <p>
        If you believe something on Handgilt copies your work, email us at
        [Handgilt@gmail.com] with a link to the content and proof that you own
        the original.
      </p>

      <h2>11. No Guarantees</h2>
      <p>
        Handgilt is provided “as is.” We do not promise that your art will sell,
        that the site will always be available, or that it will be free of
        errors.
      </p>

      <h2>12. Limit Of Liability</h2>
      <p>
        To the fullest extent allowed by law, Handgilt is not liable for
        indirect or consequential losses arising from your use of the site.
      </p>

      <h2>13. Ending Your Account</h2>
      <p>
        You can stop using Handgilt at any time and ask us to delete your
        account. We may suspend or end accounts that break these terms.
      </p>

      <h2>14. Changes</h2>
      <p>
        We may update these terms. If we make important changes, we will post
        the new version here with an updated date.
      </p>

      <h2>15. Contact And Governing Law</h2>
      <p>
        Questions: Handgilt@gmail.com. These terms are governed by the laws
        of the state of New Jersey.
      </p>
    </main>
  )
}