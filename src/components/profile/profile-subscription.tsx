"use client";

import { useState } from "react";
import { CreditCard, ExternalLink, Sparkles, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface ProfileSubscriptionProps {
  subscriptionStatus?: string | null;
  trialStartedAt?: string | null;
  stripeCustomerId?: string | null;
}

export function ProfileSubscription({
  subscriptionStatus,
  trialStartedAt,
  stripeCustomerId,
}: ProfileSubscriptionProps) {
  const [loading, setLoading] = useState(false);

  const isActive = subscriptionStatus === "active";

  // Calculate remaining trial days
  let trialDaysLeft = 0;
  if (trialStartedAt) {
    const start = new Date(trialStartedAt).getTime();
    const now = new Date().getTime();
    const elapsedDays = (now - start) / (1000 * 60 * 60 * 24);
    trialDaysLeft = Math.max(0, Math.ceil(7 - elapsedDays));
  }

  const handleManage = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error("Unable to open billing portal. Please contact support.");
        setLoading(false);
      }
    } catch {
      toast.error("Failed to open billing portal.");
      setLoading(false);
    }
  };

  return (
    <div className="pf-panel p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-emerald-600" />
          <h3 className="pf-panel-heading text-xs font-semibold uppercase tracking-wider">
            Subscription & Billing
          </h3>
        </div>
        {isActive ? (
          <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3 w-3" /> Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            <Clock className="h-3 w-3" /> {trialDaysLeft} Days Trial Left
          </span>
        )}
      </div>

      <div className="mb-3">
        <p className="text-sm font-semibold text-slate-800">
          {isActive ? "Athena MCAT Membership" : "7-Day Free Trial"}
        </p>
        <p className="text-xs text-slate-500 mt-0.5">
          {isActive
            ? "Full recurring access to all AI lessons, quizzes, and practice exams."
            : `${trialDaysLeft} days remaining in your unrestricted free trial period.`}
        </p>
      </div>

      <div className="pt-1">
        {isActive ? (
          <button
            onClick={handleManage}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Opening Portal..." : "Manage Subscription / Billing"}
            <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
          </button>
        ) : (
          <Link
            href="/paywall"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-sm transition-all"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Upgrade to Paid Membership</span>
          </Link>
        )}
      </div>
    </div>
  );
}