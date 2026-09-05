import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { TopNavWrapper } from "@/components/layout/top-nav-wrapper";
import { MissedSessionReset } from "@/components/layout/missed-session-reset";
import { getUserByClerkId } from "@/lib/db/queries/users";
import { getAccessStatus } from "@/lib/stripe/subscription";

// Routes that are accessible even when subscription is locked
const PAYWALL_BYPASS = ["/paywall"];

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId: clerkId } = await auth();

  if (clerkId) {
    const user = await getUserByClerkId(clerkId);

    // Show missed-session reset screen if required
    if (user?.resetRequired) {
      return <MissedSessionReset />;
    }

    // -- Subscription / Paywall gate -----------------------------------------
    if (user) {
      // If locked, check Stripe directly (handles localhost where webhooks cannot reach private IP)
      if (user.subscriptionStatus !== "active") {
        try {
          const { stripe } = await import("@/lib/stripe/client");
          const { updateSubscription } = await import("@/lib/db/queries/users");
          const customers = await stripe.customers.list({ email: user.email, limit: 1 });
          if (customers.data.length > 0) {
            const subs = await stripe.subscriptions.list({
              customer: customers.data[0].id,
              status: "active",
              limit: 1,
            });
            if (subs.data.length > 0) {
              user.subscriptionStatus = "active";
              await updateSubscription(user.id, {
                subscriptionStatus: "active",
                stripeCustomerId: customers.data[0].id,
                stripeSubscriptionId: subs.data[0].id,
              });
            }
          }
        } catch {
          // Ignore Stripe check failure
        }
      }

      const status = getAccessStatus({
        trialStartedAt:     user.trialStartedAt,
        subscriptionStatus: user.subscriptionStatus,
      });

      if (status === "locked") {
        redirect("/paywall");
      }
    }
  }

  return (
    <div className="min-h-screen">
      <TopNavWrapper />
      <main>{children}</main>
    </div>
  );
}
