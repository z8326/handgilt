'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import BuyButton from '@/components/BuyButton'

const usd = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })
const when = (iso) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

// Shown under an ended auction. The bidder whose turn it is gets a Pay button;
// everyone else sees where the auction stands.
export default function AuctionPay({ artworkId, payer }) {
  const [userId, setUserId] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user?.id ?? null))
  }, [])

  if (!payer) return <p className="muted">This auction ended without a sale.</p>
  if (userId === undefined) return null

  if (userId === payer.bidderId) {
    return (
      <div className="bid-form">
        <h3>{payer.rank === 0 ? 'You Won This Auction' : 'This Piece Is Offered To You'}</h3>
        <p className="muted small">
          {payer.rank === 0
            ? 'Yours was the highest bid.'
            : 'The higher bidder did not pay in time, so it now passes to you at your bid.'}{' '}
          Please pay by {when(payer.deadline)}, or it passes to the next bidder.
        </p>
        <BuyButton artworkId={artworkId} price={usd(payer.amount)} label="Pay For Your Winning Bid" />
      </div>
    )
  }

  return (
    <p className="muted">
      Auction ended. Waiting for the {payer.rank === 0 ? 'winning' : 'next'} bidder to pay
      (until {when(payer.deadline)}).
    </p>
  )
}
