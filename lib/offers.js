// Rules for Make an Offer, shared by the pages and the checkout route.
export const OFFER_MIN_SHARE = 0.5 // offers must be at least half the listed price
export const OFFER_PAY_DAYS = 3 // an accepted offer must be paid within this many days

export function offerPayDeadline(respondedAt) {
  return new Date(new Date(respondedAt).getTime() + OFFER_PAY_DAYS * 86400000)
}

export function offerStillPayable(offer, now = Date.now()) {
  return (
    offer?.status === 'accepted' &&
    offer.responded_at &&
    now < offerPayDeadline(offer.responded_at).getTime()
  )
}
