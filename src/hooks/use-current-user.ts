"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

type UserData = {
  user: {
    id: string;
    clerkId: string;
    email: string;
    displayName: string | null;
    avatarUrl: string | null;
    skillScore: number | null;
    targetScore: number | null;
    mcatTestDate: string | null;
    mcatExpiredPromptDismissedAt: string | null;
    onboardingCompleted: boolean;
    timezone: string | null;
    subscriptionStatus?: string | null;
    trialStartedAt?: string | null;
    stripeCustomerId?: string | null;
  };
  onboarding: {
    currentStep: "plan" | "quiz" | "schedule" | "completed";
    quizQuestionIndex: number;
    lessonPreference: "view_now" | "queue_for_later" | null;
  } | null;
  isAdmin: boolean;
};

async function fetchUser(): Promise<UserData> {
  const res = await fetch("/api/user/me");
  if (res.status === 404) {
    await fetch("/api/user/sync", { method: "POST" });
    const retryRes = await fetch("/api/user/me");
    if (!retryRes.ok) throw new Error("Failed to load user data");
    return retryRes.json();
  }
  if (!res.ok) throw new Error("Failed to load user data");
  return res.json();
}

export function useCurrentUser() {
  const { data, isLoading, error, refetch } = useQuery<UserData>({
    queryKey: ["user"],
    queryFn: fetchUser,
    staleTime: 5 * 60_000,
  });

  // Auto-detect browser timezone and sync to server if it differs from stored value.
  // Runs once per user session (when userId first appears after login).
  const userId = data?.user.id;
  useEffect(() => {
    if (!userId) return;
    try {
      const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (browserTz && browserTz !== data?.user.timezone) {
        fetch("/api/user/timezone", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ timezone: browserTz }),
        }).catch(() => {});
      }
    } catch {
      // Intl not available — skip silently
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  return {
    data: data ?? null,
    loading: isLoading,
    error: error ? (error as Error).message : null,
    refetch,
  };
}
