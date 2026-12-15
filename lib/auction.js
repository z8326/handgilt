// Works out who may pay for an ended auction. No database changes needed.
//
// When an auction ends, the highest bidder has PAY_WINDOW_DAYS to pay.
// If they don't, the chance passes to the next-highest bidder for the same
// number of days, and so on. Bids are not binding, so nobody is charged
// automatically; the eligible bidder sees a "Pay" button on the art page.
export const PAY_WINDOW_DAYS = 3
const WINDOW_MS = PAY_WINDOW_DAYS * 86400000

// bids: [{ bidder_id, amount_usd }]. Returns null if nobody can pay right now.
export function auctionPayer(bids, endsAt, now = Date.now()) {
  const end = new Date(endsAt).getTime()
  if (!end || now < end) return null

  // Each bidder counts once, at their highest bid, highest first.
  const best = new Map()
  for (const b of bids || []) {
    const amt = Number(b.amount_usd)
    if (!b.bidder_id || !(amt > 0)) continue
    if (!best.has(b.bidder_id) || amt > best.get(b.bidder_id)) best.set(b.bidder_id, amt)
  }
  const ranked = [...best.entries()]
    .map(([bidderId, amount]) => ({ bidderId, amount }))
    .sort((x, y) => y.amount - x.amount)

  const rank = Math.floor((now - end) / WINDOW_MS)
  if (rank >= ranked.length) return null
  return {
    ...ranked[rank],
    rank, // 0 = the winner, 1 = runner-up, ...
    deadline: new Date(end + (rank + 1) * WINDOW_MS).toISOString(),
  }
}
