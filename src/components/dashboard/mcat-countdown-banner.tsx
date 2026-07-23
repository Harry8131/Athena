"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, X } from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { daysUntil, toneForGap } from "@/lib/mcat-reminder";

const TONE_COPY: Record<"urgent" | "steady" | "reassuring", string> = {
  urgent: "There's real ground to make up — make the most of this final week.",
  steady: "You're making solid progress. Keep the momentum going.",
  reassuring: "You're in a strong position. Stay consistent through test day.",
};

export function McatCountdownBanner() {
  const { data: userData, refetch } = useCurrentUser();
  const [dismissing, setDismissing] = useState(false);

  const testDate = userData?.user.mcatTestDate ?? null;
  if (!testDate) return null;

  const daysUntilTest = daysUntil(testDate);

  if (daysUntilTest < 0) {
    // Test date has passed. Show a one-time dismissible prompt, unless
    // already dismissed — never show a negative day count.
    if (userData?.user.mcatExpiredPromptDismissedAt) return null;

    const handleDismiss = async () => {
      setDismissing(true);
      try {
        await fetch("/api/user/dismiss-mcat-reminder", { method: "POST" });
        await refetch();
      } finally {
        setDismissing(false);
      }
    };

    return (
      <div className="flex items-center gap-3 border bg-card px-5 py-3">
        <CalendarClock className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span className="flex-1 text-sm text-muted-foreground">
          Your MCAT test date has passed. Retaking?{" "}
          <Link href="/profile#mcat-goal" className="font-medium text-foreground underline underline-offset-2">
            Set a new test date
          </Link>
          .
        </span>
        <button
          type="button"
          onClick={handleDismiss}
          disabled={dismissing}
          aria-label="Dismiss"
          className="shrink-0 text-muted-foreground hover:text-foreground disabled:opacity-50"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  // Only the final week gets a persistent dashboard banner — earlier
  // checkpoints (90/30/14 days out) are email-only, per the agreed design.
  if (daysUntilTest > 7) return null;

  const tone = toneForGap(userData?.user.skillScore ?? null, userData?.user.targetScore ?? 0);

  return (
    <div className="flex items-center gap-3 border bg-card px-5 py-3">
      <CalendarClock className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">
          {daysUntilTest === 0 ? "Your MCAT is today!" : `${daysUntilTest} day${daysUntilTest === 1 ? "" : "s"} until your MCAT.`}
        </span>{" "}
        {TONE_COPY[tone]}
      </span>
    </div>
  );
}
