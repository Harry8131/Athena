"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function MissedSessionReset() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleReset() {
    setLoading(true);
    try {
      const res = await fetch("/api/reset", { method: "POST" });
      if (!res.ok) throw new Error("Reset failed");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      {/* Card */}
      <div className="relative mx-auto max-w-md w-full px-8 py-10 text-center rounded-2xl border border-border bg-card shadow-lg">
        <div className="mb-6 text-6xl">⚡</div>

        <h1 className="mb-3 text-3xl font-bold text-foreground">
          Session Missed
        </h1>

        <p className="mb-2 text-lg text-foreground/80">
          You missed a scheduled study session.
        </p>
        <p className="mb-8 text-sm text-muted-foreground">
          No worries — everyone slips. Acknowledge it and get back on track to
          keep your progress alive.
        </p>

        <button
          onClick={handleReset}
          disabled={loading}
          className="w-full rounded-xl px-6 py-3.5 font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
          style={{
            background: "linear-gradient(135deg, #b2e0d0 0%, #8ecfb8 50%, #68b298 100%)",
            boxShadow: "0 4px 24px rgba(104,178,152,0.35)",
          }}
        >
          {loading ? "Resuming…" : "Get Back On Track"}
        </button>
      </div>
    </div>
  );
}
