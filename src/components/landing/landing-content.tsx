"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Brain, Target, Activity, ChevronRight, Check, ChevronDown, Users, BookOpen, TrendingUp, Zap, Shield, Clock, Menu, X } from "lucide-react";
import { useUser, useClerk } from "@clerk/nextjs";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useEffect } from "react";

function SectionRing({ pct, color }: { pct: number; color: string }) {
  const r = 30;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width="76" height="76" className="-rotate-90">
      <circle cx="38" cy="38" r={r} fill="none" stroke="rgba(0,0,0,0.04)" strokeWidth="7" />
      <circle
        cx="38" cy="38" r={r} fill="none"
        stroke={color} strokeWidth="7"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        style={{ filter: `drop-shadow(0 0 4px ${color})` }}
      />
    </svg>
  );
}

export function LandingContent() {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [waitlistLoading, setWaitlistLoading] = useState(false);

  const { isLoaded: clerkLoaded, isSignedIn, user: clerkUser } = useUser();
  const { signOut } = useClerk();
  const { data: currentUserData, loading: userLoading } = useCurrentUser();

  const handleEnter = () => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => {
      if (isSignedIn) {
        if (currentUserData?.user?.onboardingCompleted) {
          router.push("/dashboard");
        } else {
          router.push("/onboarding");
        }
      } else {
        router.push("/sign-up");
      }
    }, 700);
  };

  const handleWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setWaitlistLoading(true);
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (response.ok) {
        setEmailSubmitted(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setWaitlistLoading(false);
    }
  };

  const faqs = [
    {
      q: "How does the AI whiteboard tutoring work?",
      a: "Athena's AI whiteboard mimics a real MCAT tutor. Instead of just showing a text explanation, it draws diagrams, maps out pathways, and asks Socratic questions that help you figure out the correct answer yourself.",
    },
    {
      q: "Is Athena suitable for all 4 MCAT sections?",
      a: "Yes. Athena is custom-built to cover Chemical and Physical Foundations (C/P), Critical Analysis and Reasoning Skills (CARS), Biological and Biochemical Foundations (B/B), and Psychological, Social, and Biological Foundations of Behavior (P/S).",
    },
    {
      q: "Can I track my score improvements over time?",
      a: "Absolutely. Athena tracks your starting diagnostic score and gives you real-time estimates of your composite score (472–528) and section scores (118–132) as you complete daily practice quests.",
    },
    {
      q: "What happens after I join the waitlist?",
      a: "You'll receive a confirmation email and early access before the public launch. Waitlist members also get a discounted rate locked in for life.",
    },
  ];

  return (
    <div
      className={`min-h-screen text-slate-800 overflow-x-hidden relative transition-opacity duration-700 ${
        leaving ? "leaving opacity-0" : ""
      }`}
      style={{
        background: "linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%)"
      }}
    >
      {/* Background Subtle Vector Gradients */}
      <div className="absolute top-[5%] left-[20%] w-[450px] h-[450px] rounded-full bg-blue-100/35 blur-[120px] pointer-events-none z-0" />
      <div className="absolute top-[25%] right-[10%] w-[400px] h-[400px] rounded-full bg-emerald-100/30 blur-[100px] pointer-events-none z-0" />
      <div className="absolute bottom-[20%] left-[15%] w-[450px] h-[450px] rounded-full bg-indigo-100/25 blur-[130px] pointer-events-none z-0" />

      {/* ── Navbar ── */}
      <div className="sticky top-0 z-50 w-full px-4 pt-4">
        <nav className="mx-auto max-w-5xl rounded-2xl border border-slate-200/80 bg-white/75 backdrop-blur-md shadow-sm">
          <div className="px-5 sm:px-6 py-3 flex items-center justify-between">
            <Link href="/" className="text-xl sm:text-2xl font-bold leading-none text-slate-900" style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}>
              athena<span className="text-emerald-600">.</span>
            </Link>

            <div className="flex items-center gap-3">
              {isSignedIn ? (
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-1.5 text-sm text-slate-800 transition-all cursor-pointer select-none py-1.5 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100"
                  >
                    <span>{clerkUser?.firstName ?? clerkUser?.emailAddresses?.[0]?.emailAddress ?? "User"}</span>
                    <ChevronDown size={14} className={`text-slate-500 transition-transform duration-300 ${dropdownOpen ? "rotate-180" : ""}`} />
                  </button>

                  {dropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-40 cursor-default" onClick={() => setDropdownOpen(false)} />
                      <div className="absolute right-0 mt-2.5 z-50 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg overflow-hidden">
                        <div className="px-3 py-2 border-b border-slate-100 mb-1 text-left">
                          <p className="text-[10px] text-slate-400 uppercase tracking-widest">Signed in</p>
                          <p className="text-sm text-slate-800 truncate mt-0.5">{clerkUser?.firstName ?? "User"}</p>
                        </div>
                        <div className="space-y-0.5">
                          <Link
                            href={currentUserData?.user?.onboardingCompleted ? "/dashboard" : "/onboarding"}
                            onClick={() => setDropdownOpen(false)}
                            className="flex w-full items-center px-3 py-2 text-left text-sm text-slate-800 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition-all"
                          >
                            Enter App
                          </Link>
                          {currentUserData?.isAdmin && (
                            <Link
                              href="/admin"
                              onClick={() => setDropdownOpen(false)}
                              className="flex w-full items-center px-3 py-2 text-left text-sm text-slate-800 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition-all"
                            >
                              Admin Panel
                            </Link>
                          )}
                          <div className="h-px bg-slate-100 my-1" />
                          <button
                            onClick={() => {
                              setDropdownOpen(false);
                              signOut({ redirectUrl: "/" });
                            }}
                            className="flex w-full items-center px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          >
                            Sign out
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <Link href="/sign-in" className="text-sm text-slate-500 hover:text-slate-900 hover:underline hover:decoration-blue-500 hover:underline-offset-4 transition-all mr-3 font-medium">
                    Log In
                  </Link>
                  <button
                    onClick={handleEnter}
                    className="px-4 py-1.5 sm:px-5 sm:py-2 rounded-lg text-xs sm:text-sm font-bold text-white transition-all bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 shadow-[0_4px_12px_rgba(37,99,235,0.15)] hover:shadow-[0_4px_20px_rgba(37,99,235,0.25)] cursor-pointer"
                  >
                    GET STARTED
                  </button>
                </>
              )}
            </div>
          </div>
        </nav>
      </div>

      {/* Accent line below navbar */}
      <div
        className="relative z-10 w-full"
        style={{
          height: "3px",
          background: "linear-gradient(to right, #2563EB, #10B981, #2563EB)",
        }}
      />

      {/* ── Hero ── */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-16 sm:pb-24 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="text-center lg:text-left">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold tracking-wide bg-emerald-550/10 border border-emerald-200 text-emerald-700 uppercase bg-emerald-50">
            MCAT Prep Reimagined
          </div>
          <h1 className="font-bold text-3xl sm:text-5xl md:text-6xl tracking-tight text-slate-900 mb-5 leading-[1.1]" style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}>
            <span className="font-serif italic text-slate-800 lowercase normal-case tracking-normal block mb-2 font-light" style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}>Consistency beats —</span>
            <span className="font-extrabold tracking-wider text-emerald-600 text-4xl sm:text-6xl md:text-7xl block mt-1">intensity.</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-700 max-w-xl mx-auto lg:mx-0 leading-relaxed mb-8">
            Athena uses AI-powered adaptive learning to master all 4 MCAT sections — C/P, CARS, B/B, and P/S — and raise your composite score from 472 to 528.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start">
            <button
              type="button"
              onClick={handleEnter}
              className="w-full sm:w-auto px-6 py-3 sm:px-8 sm:py-4 rounded-xl text-sm font-bold text-white transition-all bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              START PREPARING
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* 3D Doctor Image */}
        <div className="relative h-[250px] sm:h-[320px] lg:h-[420px] flex items-end justify-center mt-8 lg:mt-0">
          <div className="relative w-full h-full flex items-end justify-center">
            {/* Soft glow behind */}
            <div className="absolute bottom-[5%] left-1/2 -translate-x-1/2 w-[75%] h-[55%] rounded-full bg-blue-200/30 blur-[80px] pointer-events-none" />
            <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 w-[50%] h-[35%] rounded-full bg-emerald-200/20 blur-[50px] pointer-events-none" />
            {/* Card-style bevel wrapper */}
            <div className="relative z-10 h-[95%] w-auto rounded-3xl shadow-[20px_20px_40px_rgba(15,23,42,0.08)] overflow-hidden transition-all duration-300 ease-out">
              <img
                src="/images/doctor_3d_hero.png"
                alt="MCAT Doctor"
                className="h-full object-contain [mask-image:radial-gradient(circle_at_center,white_60%,transparent_100%)]"
                style={{
                  filter: "drop-shadow(-10px 10px 20px rgba(0,0,0,0.12))",
                  transform: "translateY(-8px) scale(1.03)",
                }}
              />
            </div>
          </div>
        </div>
      </main>

      {/* ── Stats Bar ── */}
      <section className="relative z-10 px-4 sm:px-6 py-10 max-w-[1200px] mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {[
            { icon: Users,      value: "500+",       label: "Pre-Med Students" },
            { icon: TrendingUp, value: "+12 pts",    label: "Avg Score Increase" },
            { icon: BookOpen,   value: "3,000+",     label: "MCAT Questions" },
            { icon: Zap,        value: "4 Sections", label: "Full MCAT Coverage" },
          ].map(({ icon: Icon, value, label }) => (
            <div
              key={label}
              className="group flex flex-col items-center justify-center gap-2 sm:gap-3 rounded-[20px] py-5 px-4 sm:py-7 sm:px-5 text-center bg-white border border-[#E5E7EB] shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(37,99,235,0.10),0_2px_8px_rgba(15,23,42,0.06)] hover:-translate-y-1.5 hover:border-blue-200/70 transition-all duration-[250ms] ease-out"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center bg-emerald-50">
                <Icon size={20} className="sm:w-6 sm:h-6 text-[#10B981]" strokeWidth={1.75} />
              </div>
              <span className="text-xl sm:text-3xl font-bold text-[#0F172A] tracking-tight leading-none mt-1 sm:mt-0">
                {value}
              </span>
              <span className="text-[9px] sm:text-[11px] text-[#64748B] uppercase tracking-[0.12em] font-medium leading-tight">
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features (3D with Bevel on BOTTOM-LEFT) ── */}
      <section id="features" className="relative z-10 px-4 sm:px-6 py-12 sm:py-24 max-w-[1200px] mx-auto overflow-hidden">
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold tracking-wide bg-blue-50 border border-blue-200 text-blue-700 uppercase">
            Why Athena
          </div>
          <h2 className="font-bold text-2xl sm:text-4xl md:text-5xl tracking-tight text-slate-900" style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}>
            Everything you need to <span className="text-emerald-600">master the MCAT.</span>
          </h2>
        </div>
        
        {/* Floating animated light-blue stars */}
        <div className="absolute inset-0 pointer-events-none z-0">
          {Array.from({ length: 100 }).map((_, i) => {
            const top = ((i * 17) % 90) + 5;
            const left = ((i * 13) % 96) + 2;
            const delay = (i * 0.18).toFixed(2);
            const duration = (12 + (i % 18)).toFixed(0);
            const size = i % 4 === 0 ? "w-1.5 h-1.5" : "w-1 h-1";
            const twinkleClass = i % 2 === 0 ? "animate-star-twinkle-1" : "animate-star-twinkle-2";
            
            return (
              <div
                key={i}
                className={`absolute bg-blue-400/35 rounded-full blur-[0.5px] ${size} ${twinkleClass}`}
                style={{
                  top: `${top}%`,
                  left: `${left}%`,
                  animationName: "star-float",
                  animationTimingFunction: "linear",
                  animationIterationCount: "infinite",
                  animationDelay: `${delay}s`,
                  animationDuration: `${duration}s`,
                }}
              />
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 relative z-10">
          {[
            {
              icon: Target,
              title: "Diagnostic Assessment",
              desc: "A 25-question diagnostic quiz across all 4 MCAT sections identifies your exact weak areas and sets your personalized starting score.",
            },
            {
              icon: Brain,
              title: "AI Micro-Lessons",
              desc: "Get stuck on a passage or concept? Athena's AI tutor explains it instantly — covering 3,000+ MCAT questions across passage-based and standalone formats.",
            },
            {
              icon: Activity,
              title: "Score Tracking",
              desc: "Track your composite MCAT score (472–528) and all 4 section scores (118–132 each) over time with streaks, daily quests, and study reminders.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group relative p-4 sm:p-8 rounded-[20px] bg-white border border-[#E5E7EB] shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(37,99,235,0.10),0_2px_8px_rgba(15,23,42,0.06)] hover:-translate-y-1.5 hover:border-blue-200/70 transition-all duration-[250ms] ease-out flex flex-col justify-between"
            >
              <div>
                <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mb-3 sm:mb-6 bg-emerald-50">
                  <Icon size={16} className="sm:w-6 sm:h-6 text-[#10B981]" strokeWidth={1.75} />
                </div>
                <h3 className="text-base sm:text-lg font-bold mb-1.5 sm:mb-3 tracking-tight text-[#0F172A]">{title}</h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-snug sm:leading-relaxed">
                  {desc}
                </p>
              </div>
              <div className="mt-4 sm:mt-7 flex">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-600 transition-colors relative pb-1">
                  Learn More
                  <ChevronRight size={14} className="transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works (3D with Bevel on BOTTOM-RIGHT) ── */}
      <section id="how-it-works" className="relative z-10 px-4 sm:px-6 py-12 sm:py-24 max-w-[1200px] mx-auto overflow-hidden">
        {/* Water wave background */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-[0.45]">
          {/* Wave 1 – slowest */}
          <div className="animate-wave-slow absolute bottom-0 left-0 w-[200%] h-full">
            <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <path fill="#eff6ff" d="M0,160L60,154.7C120,149,240,139,360,149.3C480,160,600,192,720,192C840,192,960,160,1080,138.7C1200,117,1320,107,1380,101.3L1440,96L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"/>
            </svg>
          </div>
          {/* Wave 2 – medium */}
          <div className="animate-wave-medium absolute bottom-0 left-0 w-[200%] h-full" style={{ animationDelay: "-2s" }}>
            <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <path fill="#e0f2fe" d="M0,224L60,208C120,192,240,160,360,165.3C480,171,600,213,720,218.7C840,224,960,192,1080,176C1200,160,1320,160,1380,160L1440,160L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"/>
            </svg>
          </div>
          {/* Wave 3 – fastest */}
          <div className="animate-wave-fast absolute bottom-0 left-0 w-[200%] h-full" style={{ animationDelay: "-4s" }}>
            <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <path fill="#dbeafe" d="M0,256L60,240C120,224,240,192,360,197.3C480,203,600,245,720,250.7C840,256,960,224,1080,213.3C1200,203,1320,213,1380,218.7L1440,224L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"/>
            </svg>
          </div>
        </div>

        <div className="text-center mb-10 sm:mb-16 relative z-10">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold tracking-wide bg-emerald-50 border border-emerald-250 text-emerald-700 uppercase">
            How It Works
          </div>
          <h2 className="font-bold text-2xl sm:text-4xl md:text-5xl tracking-tight text-slate-900" style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}>
            From zero to <span className="text-blue-600">target score.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
          {[
            {
              step: "01",
              icon: Target,
              title: "Diagnose",
              desc: "Take a 25-question diagnostic quiz across all 4 MCAT sections. Athena identifies your exact weak points and sets your baseline score.",
              textClass: "text-blue-600",
              iconBg: "bg-blue-50",
              iconColor: "text-blue-500"
            },
            {
              step: "02",
              icon: Brain,
              title: "Learn",
              desc: "AI-generated micro-lessons walk you through concepts on an interactive whiteboard — Socratic tutoring that never just gives you the answer.",
              textClass: "text-emerald-600",
              iconBg: "bg-emerald-50",
              iconColor: "text-[#10B981]"
            },
            {
              step: "03",
              icon: Zap,
              title: "Practice",
              desc: "Daily adaptive quests and 3,000+ MCAT-style questions keep you sharp. When you get stuck, the AI tutor steps in immediately.",
              textClass: "text-blue-600",
              iconBg: "bg-blue-50",
              iconColor: "text-blue-500"
            },
            {
              step: "04",
              icon: TrendingUp,
              title: "Track",
              desc: "Watch your composite score climb. Section-by-section breakdowns, streaks, and study reminders keep you accountable every day.",
              textClass: "text-emerald-600",
              iconBg: "bg-emerald-50",
              iconColor: "text-[#10B981]"
            },
          ].map(({ step, icon: Icon, title, desc, textClass, iconBg, iconColor }) => (
            <div
              key={step}
              className="group relative p-4 sm:p-6 rounded-[20px] bg-white border border-[#E5E7EB] shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(37,99,235,0.10),0_2px_8px_rgba(15,23,42,0.06)] hover:-translate-y-1.5 hover:border-blue-200/70 transition-all duration-[250ms] ease-out flex flex-col justify-between"
            >
              <div>
                <div className={`text-[9px] sm:text-[10px] tracking-[0.2em] mb-2 sm:mb-4 uppercase font-bold ${textClass}`}>
                  Step {step}
                </div>
                <div className={`w-8 h-8 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center mb-3 sm:mb-5 ${iconBg}`}>
                  <Icon size={16} className={`sm:w-[22px] sm:h-[22px] ${iconColor}`} strokeWidth={1.75} />
                </div>
                <h3 className="text-sm sm:text-base font-bold mb-1 sm:mb-2 tracking-tight text-[#0F172A]">
                  {title}
                </h3>
                <p className="text-[11px] sm:text-xs text-[#64748B] leading-snug sm:leading-relaxed">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Inside Athena (3D with Bevel on BOTTOM-LEFT) ── */}
      <section className="relative z-10 px-4 sm:px-6 py-12 sm:py-24 max-w-[1200px] mx-auto">
        <div className="text-center mb-10 sm:mb-16">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold tracking-wide bg-blue-50 border border-blue-200 text-blue-700 uppercase">
            Inside Athena
          </div>
          <h2 className="font-bold text-2xl sm:text-4xl md:text-5xl tracking-tight text-slate-900" style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}>
            Built for how you <span className="text-emerald-600">actually learn.</span>
          </h2>
          <p className="mt-4 text-slate-650 text-base max-w-xl mx-auto">
            Every feature is designed around the MCAT — not adapted from a generic quiz app.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { 
              src: "/images/Image1.jpeg", 
              alt: "Athena AI whiteboard lesson",        
              label: "AI Whiteboard",   
              title: "Interactive micro-lessons that draw as they teach",
              textClass: "text-emerald-600"
            },
            { 
              src: "/images/Image2.jpeg", 
              alt: "Athena dashboard and score tracking",
              label: "Score Dashboard", 
              title: "Real-time MCAT composite + section score tracking",
              textClass: "text-blue-600"
            },
            { 
              src: "/images/Image3.jpeg", 
              alt: "Athena quiz and adaptive practice",  
              label: "Adaptive Quiz",   
              title: "MCAT-style questions that adapt to your level",
              textClass: "text-blue-600"
            },
            { 
              src: "/images/Image4.jpeg", 
              alt: "Athena AI tutor chat",               
              label: "AI Tutor",        
              title: "Socratic guidance that builds understanding, not shortcuts",
              textClass: "text-emerald-600"
            },
          ].map(({ src, alt, label, title, textClass }) => (
            <div
              key={label}
              className="group relative rounded-[20px] overflow-hidden bg-white border border-[#E5E7EB] shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(37,99,235,0.10),0_2px_8px_rgba(15,23,42,0.06)] hover:-translate-y-1.5 hover:border-blue-200/70 transition-all duration-[250ms] ease-out flex flex-col justify-between"
            >
              <div className="aspect-[16/9] overflow-hidden bg-slate-50 flex items-center justify-center p-3 border-b border-[#E5E7EB]">
                <img
                  src={src}
                  alt={alt}
                  className="w-full h-full object-contain rounded-xl group-hover:scale-[1.02] transition-all duration-500"
                />
              </div>
              <div className="p-4 sm:p-6">
                <div className={`text-[9px] sm:text-[10px] uppercase tracking-[0.12em] mb-1 sm:mb-2 font-bold ${textClass}`}>
                  {label}
                </div>
                <h3 className="text-sm sm:text-lg font-bold text-[#0F172A] leading-snug">{title}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="relative z-10 px-4 sm:px-6 py-12 sm:py-24 max-w-[1100px] mx-auto">
        <div className="text-center mb-10 sm:mb-16">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold tracking-wide bg-emerald-50 border border-emerald-200 text-emerald-700 uppercase">
            Pricing Plans
          </div>
          <h2 className="font-bold text-2xl sm:text-4xl md:text-5xl tracking-tight text-slate-900" style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}>
            Simple <span className="text-blue-600">pricing.</span>
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm max-w-lg mx-auto mt-3 leading-relaxed">
            Start with a 7-day free trial. No credit card required.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto items-stretch">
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
              <Link
                href="/sign-up"
                className="w-full flex items-center justify-center text-center text-white bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 px-4 py-3.5 sm:py-4 rounded-xl uppercase tracking-widest text-xs font-bold transition-all shadow-md shadow-blue-500/20"
              >
                <span>Subscribe Monthly</span>
                <ChevronRight size={14} className="ml-1.5" />
              </Link>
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
              <Link
                href="/sign-up"
                className="w-full flex items-center justify-center text-center text-white bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 px-4 py-3.5 sm:py-4 rounded-xl uppercase tracking-widest text-xs font-bold transition-all shadow-md shadow-blue-500/20"
              >
                <span>Subscribe Annually</span>
                <ChevronRight size={14} className="ml-1.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="relative z-10 px-4 sm:px-6 py-12 sm:py-24 max-w-[800px] mx-auto">
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold tracking-wide bg-blue-50 border border-blue-200 text-blue-700 uppercase">
            FAQ
          </div>
          <h2 className="font-bold text-2xl sm:text-4xl tracking-tight text-slate-900" style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}>
            Common <span className="text-emerald-600">questions.</span>
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className={`rounded-[20px] overflow-hidden transition-all duration-[250ms] ease-out bg-white border ${
                openFaq === i
                  ? "border-blue-200/70 shadow-[0_8px_24px_rgba(37,99,235,0.10),0_2px_8px_rgba(15,23,42,0.06)]"
                  : "border-[#E5E7EB] shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(37,99,235,0.10),0_2px_8px_rgba(15,23,42,0.06)] hover:-translate-y-1 hover:border-blue-200/70"
              }`}
            >
              <button
                className="w-full flex items-center justify-between gap-3 sm:gap-4 px-4 py-3 sm:px-6 sm:py-5 text-left"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <span className="text-sm sm:text-base text-[#0F172A] font-medium leading-snug">{faq.q}</span>
                <ChevronDown
                  size={14}
                  className="sm:w-[18px] sm:h-[18px] shrink-0 transition-transform duration-300 text-emerald-600"
                  style={{ transform: openFaq === i ? "rotate(180deg)" : "none" }}
                />
              </button>
              {openFaq === i && (
                <div className="px-4 pb-3 sm:px-6 sm:pb-5">
                  <div className="h-px w-full mb-2 sm:mb-4 bg-[#E5E7EB]" />
                  <p className="text-[11px] sm:text-sm text-[#64748B] leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section id="waitlist" className="relative z-10 px-4 sm:px-6 py-12 sm:py-24 max-w-[900px] mx-auto">
        <div className="relative rounded-[20px] overflow-hidden p-6 sm:p-16 text-center bg-white border border-[#E5E7EB] shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_rgba(37,99,235,0.10),0_2px_8px_rgba(15,23,42,0.06)] hover:-translate-y-1 hover:border-blue-200/70 transition-all duration-[250ms] ease-out">
          <div className="inline-block mb-6 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide bg-emerald-50 border border-emerald-255 text-emerald-700 uppercase">
            Limited Early Access
          </div>
          <h2 className="font-bold text-2xl sm:text-4xl md:text-5xl tracking-tight text-slate-900 mb-4" style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}>
            Ready to raise your <span className="text-blue-600">MCAT score?</span>
          </h2>
          <p className="text-slate-600 text-base sm:text-lg max-w-xl mx-auto mb-10 font-light">
            Join the waitlist and get early access before the public launch. Waitlist members lock in a discounted rate for life.
          </p>

          {emailSubmitted ? (
            <div className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700">
              <Check size={18} />
              <span className="font-semibold">You&apos;re on the list! We&apos;ll be in touch soon.</span>
            </div>
          ) : (
            <form onSubmit={handleWaitlist} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 px-4 py-3 sm:px-5 sm:py-3.5 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:outline-none transition-colors border border-slate-200 bg-slate-50 focus:border-emerald-500/50"
              />
              <button
                type="submit"
                disabled={waitlistLoading}
                className="px-5 py-3 sm:px-6 sm:py-3.5 rounded-xl text-white bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 font-bold text-sm uppercase tracking-widest whitespace-nowrap transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {waitlistLoading ? "Joining..." : "Join Waitlist"}
              </button>
            </form>
          )}

          <div className="mt-6 flex items-center justify-center gap-6 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><Shield size={11} /> No spam</span>
            <span className="flex items-center gap-1.5"><Clock size={11} /> Cancel anytime</span>
            <span className="flex items-center gap-1.5"><Users size={11} /> 500+ on waitlist</span>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 mt-8 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <div className="text-xl font-bold text-slate-900 mb-3" style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}>
              athena<span className="text-emerald-600">.</span>
            </div>
            <p className="text-xs text-slate-650 leading-relaxed max-w-[220px]">
              AI-powered MCAT prep designed for pre-med students who want consistent, measurable score improvement.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <div className="text-[10px] uppercase tracking-widest text-slate-400 mb-1 font-semibold">Product</div>
            {[
              { label: "Features",     href: "#features" },
              { label: "Pricing",      href: "#pricing" },
              { label: "How It Works", href: "#how-it-works" },
              { label: "Sign In",      href: "/sign-in" },
            ].map(({ label, href }) => (
              <Link key={label} href={href} className="text-sm text-slate-650 hover:text-emerald-600 transition-all">
                {label}
              </Link>
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <div className="text-[10px] uppercase tracking-widest text-slate-400 mb-1 font-semibold">Legal</div>
            {[
              { label: "Privacy Policy",   href: "#" },
              { label: "Terms of Service", href: "#" },
              { label: "Contact Us",       href: "mailto:hello@athena.app" },
            ].map(({ label, href }) => (
              <Link key={label} href={href} className="text-sm text-slate-650 hover:text-emerald-600 transition-all">
                {label}
              </Link>
            ))}
          </div>
        </div>
        <div className="border-t border-slate-200 max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[10px] text-slate-400 tracking-[0.25em] uppercase">
            © 2025 Athena — MCAT Mastery Platform
          </p>
        </div>
      </footer>
    </div>
  );
}
