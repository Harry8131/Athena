import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("Missing STRIPE_SECRET_KEY environment variable");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Price IDs — create these in Stripe Dashboard then add to .env
export const STRIPE_PLANS = {
  monthly: process.env.STRIPE_PRICE_MONTHLY ?? "",
  annual:  process.env.STRIPE_PRICE_ANNUAL  ?? "",
} as const;

export type PlanKey = keyof typeof STRIPE_PLANS;
