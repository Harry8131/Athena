import { DailyTimeSelector } from "@/components/onboarding/schedule/daily-time-selector";
import Link from "next/link";

export default function SchedulePage() {
  return (
    <div className="relative flex flex-col items-center min-h-screen">
      {/* Full-bleed background layer (escapes the centered onboarding layout column) */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        style={{ background: "linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 50%, #EDF6FF 100%)" }}
      >
        <div className="absolute -bottom-40 -right-32 w-[500px] h-[500px] rounded-full bg-emerald-400/[0.04] blur-[80px]" />
      </div>
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center w-full min-h-screen pb-6 px-4 pt-0">
        {/* Header */}
        <div className="w-full max-w-5xl mb-4 px-0 sm:px-4">
          <header className="mx-auto max-w-5xl rounded-2xl border border-slate-200/80 bg-white/75 backdrop-blur-md shadow-sm">
            <div className="flex h-14 max-w-5xl items-center px-6">
              <Link
                href="/"
                className="text-xl font-bold leading-none text-slate-900"
                style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}
              >
                athena<span className="text-emerald-600">.</span>
              </Link>
            </div>
          </header>
        </div>
        <div
          className="w-full max-w-lg rounded-[20px] bg-white border border-[#E5E7EB] text-foreground mx-4 sm:mx-auto"
        >
          <DailyTimeSelector />
        </div>
      </div>
    </div>
  );
}

