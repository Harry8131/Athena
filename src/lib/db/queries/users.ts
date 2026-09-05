import { cache } from "react";
import { supabase } from "@/lib/supabase/client";

function mapUser(row: any) {
  return {
    id: row.id,
    clerkId: row.clerk_id,
    email: row.email,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    skillScore: row.skill_score,
    targetScore: row.target_score,
    mcatTestDate: row.mcat_test_date,
    mcatExpiredPromptDismissedAt: row.mcat_expired_prompt_dismissed_at,
    bestStreak: row.best_streak,
    onboardingCompleted: row.onboarding_completed,
    resetRequired: row.reset_required,
    startComposite: row.start_composite,
    currentComposite: row.current_composite,
    currentReadingWriting: row.current_reading_writing,
    currentMath: row.current_math,
    currentCp: row.current_cp,
    currentCars: row.current_cars,
    currentBb: row.current_bb,
    currentPs: row.current_ps,
    totalXp: row.total_xp,
    timezone: row.timezone,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
    // ── Subscription ──────────────────────────────────────────────────────
    trialStartedAt:       row.trial_started_at       ?? null,
    subscriptionStatus:   row.subscription_status    ?? "trial",
    stripeCustomerId:     row.stripe_customer_id     ?? null,
    stripeSubscriptionId: row.stripe_subscription_id ?? null,
  };
}

export const getUserByClerkId = cache(async function getUserByClerkId(clerkId: string) {
  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("clerk_id", clerkId)
    .limit(1)
    .single();

  return data ? mapUser(data) : null;
});

export async function createUser(data: {
  clerkId: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
}) {
  const { data: existing } = await supabase
    .from("users")
    .select("id, trial_started_at, subscription_status")
    .eq("clerk_id", data.clerkId)
    .maybeSingle();

  const now = new Date().toISOString();
  const trialStartedAt = existing?.trial_started_at ?? now;
  const subscriptionStatus = existing?.subscription_status ?? "trial";

  const { data: row } = await supabase
    .from("users")
    .upsert(
      {
        clerk_id: data.clerkId,
        email: data.email,
        display_name: data.displayName ?? null,
        avatar_url: data.avatarUrl ?? null,
        updated_at: now,
        trial_started_at: trialStartedAt,
        subscription_status: subscriptionStatus,
      },
      { onConflict: "clerk_id" }
    )
    .select()
    .single();

  return row ? mapUser(row) : null;
}

/** Called by the Stripe webhook to update subscription state. */
export async function updateSubscription(
  userId: string,
  data: {
    subscriptionStatus?: string;
    stripeCustomerId?: string;
    stripeSubscriptionId?: string | null;
  }
) {
  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (data.subscriptionStatus   !== undefined) update.subscription_status    = data.subscriptionStatus;
  if (data.stripeCustomerId     !== undefined) update.stripe_customer_id     = data.stripeCustomerId;
  if (data.stripeSubscriptionId !== undefined) update.stripe_subscription_id = data.stripeSubscriptionId;
  await supabase.from("users").update(update).eq("id", userId);
}

/** Sets trial_started_at on first account creation (only if not already set). */
export async function setTrialStart(userId: string) {
  await supabase
    .from("users")
    .update({ trial_started_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .eq("id", userId)
    .is("trial_started_at", null);
}

export async function setResetRequiredForUsers(userIds: string[]) {
  if (userIds.length === 0) return;

  await supabase
    .from("users")
    .update({ reset_required: true, updated_at: new Date().toISOString() })
    .in("id", userIds);
}

export async function updateUser(
  clerkId: string,
  data: Partial<{
    displayName: string;
    avatarUrl: string;
    skillScore: number;
    bestStreak: number;
    onboardingCompleted: boolean;
    startComposite: number;
    currentComposite: number;
    currentReadingWriting: number;
    currentMath: number;
    currentCp: number;
    currentCars: number;
    currentBb: number;
    currentPs: number;
    totalXp: number;
    timezone: string;
    resetRequired: boolean;
    targetScore: number;
    mcatTestDate: string;
    mcatExpiredPromptDismissedAt: string;
  }>
) {
  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (data.displayName !== undefined) update.display_name = data.displayName;
  if (data.avatarUrl !== undefined) update.avatar_url = data.avatarUrl;
  if (data.skillScore !== undefined) update.skill_score = data.skillScore;
  if (data.bestStreak !== undefined) update.best_streak = data.bestStreak;
  if (data.onboardingCompleted !== undefined) update.onboarding_completed = data.onboardingCompleted;
  if (data.startComposite !== undefined) update.start_composite = data.startComposite;
  if (data.currentComposite !== undefined) update.current_composite = data.currentComposite;
  if (data.currentReadingWriting !== undefined) update.current_reading_writing = data.currentReadingWriting;
  if (data.currentMath !== undefined) update.current_math = data.currentMath;
  if (data.currentCp !== undefined) update.current_cp = data.currentCp;
  if (data.currentCars !== undefined) update.current_cars = data.currentCars;
  if (data.currentBb !== undefined) update.current_bb = data.currentBb;
  if (data.currentPs !== undefined) update.current_ps = data.currentPs;
  if (data.totalXp !== undefined) update.total_xp = data.totalXp;
  if (data.timezone !== undefined) update.timezone = data.timezone;
  if (data.resetRequired !== undefined) update.reset_required = data.resetRequired;
  if (data.targetScore !== undefined) update.target_score = data.targetScore;
  if (data.mcatTestDate !== undefined) update.mcat_test_date = data.mcatTestDate;
  if (data.mcatExpiredPromptDismissedAt !== undefined) {
    update.mcat_expired_prompt_dismissed_at = data.mcatExpiredPromptDismissedAt;
  }

  const { data: row } = await supabase
    .from("users")
    .update(update)
    .eq("clerk_id", clerkId)
    .select()
    .single();

  return row ? mapUser(row) : null;
}

/** Clears all MCAT reminder send-tracking so a new test date re-arms fresh
 *  checkpoints (called whenever `mcatTestDate` changes to a new value). */
export async function resetMcatReminderTracking(userId: string) {
  await supabase
    .from("users")
    .update({
      mcat_reminder_90d_sent_at: null,
      mcat_reminder_30d_sent_at: null,
      mcat_reminder_14d_sent_at: null,
      mcat_reminder_last_daily_sent_date: null,
      mcat_expired_prompt_dismissed_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
}
