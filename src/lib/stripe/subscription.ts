// Returns the access status for a given user row.
// "trial"  — within 7-day free trial
// "active" — paid subscriber
// "locked" — trial expired, no active subscription

export type AccessStatus = "trial" | "active" | "locked";

export function getAccessStatus(user: {
  trialStartedAt: string | null;
  subscriptionStatus: string | null;
}): AccessStatus {
  // Paid and active
  if (user.subscriptionStatus === "active") return "active";

  // Within 7-day trial
  if (user.trialStartedAt) {
    const start = new Date(user.trialStartedAt);
    const now   = new Date();
    const diffDays = (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays < 7) return "trial";
  }

  // Expired or no subscription
  return "locked";
}
