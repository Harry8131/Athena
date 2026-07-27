"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion } from "framer-motion";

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
      {/* Subtle blue glow blobs matching app style */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden
      >
        <div
          style={{
            position: "absolute", top: "15%", left: "20%",
            width: 340, height: 340, borderRadius: "50%",
            background: "rgba(37,99,235,0.08)", filter: "blur(80px)",
            animation: "pulse 4s ease-in-out infinite",
          }}
        />
        <div
          style={{
            position: "absolute", bottom: "20%", right: "18%",
            width: 260, height: 260, borderRadius: "50%",
            background: "rgba(16,185,129,0.07)", filter: "blur(70px)",
            animation: "pulse 6s ease-in-out infinite reverse",
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative mx-auto w-full max-w-md px-8 py-10 text-center bg-card border border-border rounded-2xl"
        style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.08)" }}
      >
        {/* Icon */}
        <div
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
          style={{
            background: "linear-gradient(135deg, rgba(239,68,68,0.20), rgba(239,68,68,0.08))",
            border: "1px solid rgba(239,68,68,0.30)",
          }}
        >
          ⚡
        </div>

        <h1 className="mb-3 text-3xl font-bold text-foreground">
          Session Missed
        </h1>

        <p className="mb-2 text-base text-foreground/80">
          You missed a scheduled study session.
        </p>
        <p className="mb-8 text-sm text-muted-foreground">
          No worries — everyone slips. Acknowledge it and get back on track to keep your progress alive.
        </p>

        <button
          onClick={handleReset}
          disabled={loading}
          className="w-full rounded-xl px-6 py-3.5 font-semibold text-white transition-all hover:scale-[1.02] hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: "linear-gradient(90deg, #1d4ed8, #2563eb, #3b82f6)",
            boxShadow: "0 4px 24px rgba(37,99,235,0.45)",
          }}
        >
          {loading ? "Resuming…" : "Get Back On Track"}
        </button>
      </motion.div>
    </div>
  );
}
