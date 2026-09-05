"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Zap, Shield, Brain, Clock, ChevronRight, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const FEATURES = [
  "Unlimited AI-powered micro-lessons",
  "Full MCAT quiz bank (3,000+ questions)",
  "AI Tutor & personalized feedback",
  "Full-length MCAT practice exams",
  "Daily study schedule & streak tracking",
  "Progress analytics & score projections",
];

export default function PaywallPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<"monthly" | "annual" | null>(null);

  async function handleSubscribe(plan: "monthly" | "annual") {
    setLoading(plan);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });

      if (res.status === 401) {
        toast.error("Please sign in or create an account first.");
        router.push("/sign-in?redirect_url=/paywall");
        setLoading(null);
        return;
      }

      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error(data.error || "Unable to start checkout. Please try again.");
        setLoading(null);
      }
    } catch {
      toast.error("Connection error. Please try again.");
      setLoading(null);
    }
  }

  return (
    <div
      className="min-h-screen text-slate-800 overflow-x-hidden relative flex flex-col justify-center py-12 sm:py-20 px-4 sm:px-6"
      style={{
        background: "linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%)",
      }}
    >
      {/* Background Subtle Vector Gradients */}
      <div className="absolute top-[5%] left-[20%] w-[450px] h-[450px] rounded-full bg-blue-100/35 blur-[120px] pointer-events-none z-0" />
      <div className="absolute top-[25%] right-[10%] w-[400px] h-[400px] rounded-full bg-emerald-100/30 blur-[100px] pointer-events-none z-0" />
      <div className="absolute bottom-[20%] left-[15%] w-[450px] h-[450px] rounded-full bg-indigo-100/25 blur-[130px] pointer-events-none z-0" />

      <div className="relative z-10 max-w-[1000px] mx-auto w-full">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-14">
          <div className="inline-block mb-3 sm:mb-4 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold tracking-wide bg-emerald-50 border border-emerald-200 text-emerald-700 uppercase">
            Pricing Plans
          </div>
          <h1
            className="font-bold text-3xl sm:text-5xl md:text-6xl tracking-tight text-slate-900 mb-3"
            style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}
          >
            Simple <span className="text-blue-600">pricing.</span>
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
            Your 7-day free trial has ended. Select a plan below to continue full access to your personalized MCAT prep.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto items-stretch mb-10">
          {/* Monthly Pass Card */}
          <div className="relative flex flex-col justify-between rounded-[20px] p-6 sm:p-10 bg-white border border-[#E5E7EB] shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(37,99,235,0.10),0_2px_8px_rgba(15,23,42,0.06)] hover:-translate-y-1.5 hover:border-blue-200/70 transition-all duration-[250ms] ease-out">
            <div>
              <div className="mb-3 sm:mb-6">
                <h3
                  className="text-xl sm:text-2xl font-semibold text-slate-900"
                  style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}
                >
                  Monthly Pass
                </h3>
                <p className="text-slate-500 text-xs sm:text-sm mt-0.5 sm:mt-1 leading-snug">
                  Perfect for focused monthly MCAT prep.
                </p>
              </div>

              <div className="py-3 sm:py-5 border-y border-slate-200/60 my-4 sm:my-6">
                <div className="flex items-baseline gap-1 sm:gap-2">
                  <span className="text-xl sm:text-3xl font-light text-slate-500">$</span>
                  <span className="text-3xl sm:text-5xl font-light text-slate-900 tracking-tighter">49</span>
                  <span className="text-slate-500 text-sm sm:text-base">/mo</span>
                </div>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-widest mt-1.5 sm:mt-2 font-semibold text-emerald-600">
                  Billed monthly • Cancel anytime
                </p>
              </div>

              <ul className="space-y-2.5 sm:space-y-3.5 my-4 sm:my-6">
                {[
                  "3,000+ MCAT questions across all 4 sections",
                  "Personalized study plan based on your diagnostic",
                  "Track section scores and composite score in real-time",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm text-slate-700 leading-snug">
                    <Check size={14} className="sm:w-4 sm:h-4 shrink-0 mt-0.5 text-emerald-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 sm:pt-6">
              <button
                onClick={() => handleSubscribe("monthly")}
                disabled={loading !== null}
                className="w-full flex items-center justify-center text-center text-white bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 px-4 py-3.5 sm:py-4 rounded-xl uppercase tracking-widest text-xs font-bold transition-all shadow-md shadow-blue-500/20 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading === "monthly" ? (
                  <span className="flex items-center gap-2">
                    <RefreshCw size={14} className="animate-spin" />
                    <span>Redirecting...</span>
                  </span>
                ) : (
                  <>
                    <span>Subscribe Monthly</span>
                    <ChevronRight size={14} className="ml-1.5" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Annual / Full Prep Cycle Card */}
          <div className="relative flex flex-col justify-between rounded-[20px] p-6 sm:p-10 bg-white border-2 border-emerald-500/40 shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(16,185,129,0.12),0_2px_8px_rgba(15,23,42,0.06)] hover:-translate-y-1.5 hover:border-emerald-500/60 transition-all duration-[250ms] ease-out">
            <div>
              <div className="flex justify-between items-start mb-3 sm:mb-6">
                <div>
                  <h3
                    className="text-xl sm:text-2xl font-semibold text-emerald-900"
                    style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}
                  >
                    Full Prep Cycle
                  </h3>
                  <p className="text-slate-500 text-xs sm:text-sm mt-0.5 sm:mt-1 leading-snug">
                    Complete MCAT access until your test date.
                  </p>
                </div>
                <span className="text-[9px] sm:text-[10px] uppercase tracking-widest font-black text-white px-2.5 py-1 rounded-md whitespace-nowrap bg-emerald-600 shadow-sm">
                  Best Value
                </span>
              </div>

              <div className="py-3 sm:py-5 border-y border-emerald-200/50 my-4 sm:my-6">
                <div className="flex items-baseline gap-1 sm:gap-2">
                  <span className="text-xl sm:text-3xl font-light text-slate-500">$</span>
                  <span className="text-3xl sm:text-5xl font-light text-emerald-900 tracking-tighter">348</span>
                  <span className="text-slate-500 text-sm sm:text-base">/yr</span>
                </div>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-widest mt-1.5 sm:mt-2 font-semibold text-emerald-700">
                  Billed yearly • Save $240 vs monthly ($29/mo)
                </p>
              </div>

              <ul className="space-y-2.5 sm:space-y-3.5 my-4 sm:my-6">
                {[
                  "Everything in Monthly + passage-based questions",
                  "Full C/P, CARS, B/B, P/S section coverage",
                  "Priority AI tutor support with faster responses",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm text-slate-700 leading-snug">
                    <Check size={14} className="shrink-0 mt-0.5 text-emerald-700" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 sm:pt-6">
              <button
                onClick={() => handleSubscribe("annual")}
                disabled={loading !== null}
                className="w-full flex items-center justify-center text-center text-white bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 px-4 py-3.5 sm:py-4 rounded-xl uppercase tracking-widest text-xs font-bold transition-all shadow-md shadow-blue-500/20 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading === "annual" ? (
                  <span className="flex items-center gap-2">
                    <RefreshCw size={14} className="animate-spin" />
                    <span>Redirecting...</span>
                  </span>
                ) : (
                  <>
                    <span>Subscribe Annually</span>
                    <ChevronRight size={14} className="ml-1.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Security & Guarantees */}
        <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-10 text-slate-500 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-emerald-600" />
            <span>Encrypted Stripe Checkout</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-blue-600" />
            <span>Instant Dashboard Access</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-slate-600" />
            <span>Cancel Anytime in 1-Click</span>
          </div>
        </div>
      </div>
    </div>
  );
}
