import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe/client";
import { updateSubscription } from "@/lib/db/queries/users";
import { supabase } from "@/lib/supabase/client";
import type Stripe from "stripe";



async function getUserByStripeCustomer(customerId: string) {
  const { data } = await supabase
    .from("users")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .limit(1)
    .single();
  return data?.id ?? null;
}

async function getUserBySubMetadata(sub: Stripe.Subscription) {
  // Try metadata first (most reliable)
  const metaId = sub.metadata?.userId;
  if (metaId) return metaId;
  // Fallback: lookup by customer
  return getUserByStripeCustomer(sub.customer as string);
}

export async function POST(req: NextRequest) {
  const body    = await req.text();
  const sig     = (await headers()).get("stripe-signature") ?? "";
  const secret  = process.env.STRIPE_WEBHOOK_SECRET ?? "";

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, secret);
  } catch {
    return NextResponse.json({ error: "Webhook signature invalid" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode !== "subscription") break;

      const userId     = session.metadata?.userId;
      const customerId = session.customer as string;
      const subId      = session.subscription as string;

      if (userId) {
        await updateSubscription(userId, {
          subscriptionStatus:   "active",
          stripeCustomerId:     customerId,
          stripeSubscriptionId: subId,
        });
      }
      break;
    }

    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const userId = await getUserBySubMetadata(sub);
      if (!userId) break;

      const status = sub.status === "active" ? "active" : sub.status === "past_due" ? "past_due" : "canceled";
      await updateSubscription(userId, { subscriptionStatus: status });
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const userId = await getUserBySubMetadata(sub);
      if (!userId) break;
      await updateSubscription(userId, { subscriptionStatus: "canceled", stripeSubscriptionId: null });
      break;
    }

    case "invoice.payment_failed": {
      const invoice  = event.data.object as Stripe.Invoice;
      const customerId = invoice.customer as string;
      const userId = await getUserByStripeCustomer(customerId);
      if (!userId) break;
      await updateSubscription(userId, { subscriptionStatus: "past_due" });
      break;
    }
  }

  return NextResponse.json({ received: true });
}
