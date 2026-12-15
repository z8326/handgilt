import Stripe from 'stripe'

// Server-only Stripe client. Uses the secret key from the environment.
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

// Handgilt's cut of every sale, as a percent. Change it here and only here.
export const PLATFORM_FEE_PERCENT = 15
