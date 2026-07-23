"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";

const videoSources = [
  "/videos/bg-video1.mp4",
  "/videos/bg-video2.mp4",
  "/videos/bg-video3.mp4",
  "/videos/bg-video4.mp4",
  "/videos/bg-video5.mp4",
];

const LEARNER_TYPES = [
  { emoji: "👁️", label: "Visual Learner", desc: "I learn best with diagrams & pathways" },
  { emoji: "👂", label: "Auditory Learner", desc: "I learn by listening & discussing MCAT concepts" },
  { emoji: "📖", label: "Reading/Writing", desc: "I prefer annotating passages & textbooks" },
  { emoji: "🏋️", label: "Kinesthetic", desc: "I learn by doing MCAT practice problems" },
  { emoji: "👥", label: "Social Learner", desc: "I thrive in MCAT study groups" },
  { emoji: "🧘", label: "Solitary Learner", desc: "I focus best studying MCAT material alone" },
];

const MCAT_STAGE_OPTIONS = [
  "Just starting MCAT prep",
  "Been studying for 1-3 months",
  "Been studying for 3-6 months",
  "Retaking the MCAT",
  "Final prep stage (test in < 1 month)",
];

const MCAT_SECTIONS = [
  { key: "cp", label: "C/P", desc: "Chemistry & Physics" },
  { key: "cars", label: "CARS", desc: "Critical Reading" },
  { key: "bb", label: "B/B", desc: "Biology & Biochemistry" },
  { key: "ps", label: "P/S", desc: "Psychology & Sociology" },
];

interface OnboardingData {
  name: string;
  grade: string;
  learnerTypes: string[];
  interests: string[];
  strugglingTopic: string;
}

function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-2 rounded-full transition-all duration-300 ${
            i === current
              ? "w-6 bg-athena-green"
              : i < current
                ? "w-2 bg-athena-green/60"
                : "w-2 bg-muted"
          }`}
        />
      ))}
    </div>
  );
}

export default function OnboardingPlanPage() {
  const router = useRouter();
  const { data: userData } = useCurrentUser();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    name: "",
    grade: "",
    learnerTypes: [],
    interests: [],
    strugglingTopic: "",
  });
  const [nameInitialized, setNameInitialized] = useState(false);

  useEffect(() => {
    if (!nameInitialized && userData?.user.displayName) {
      setData((d) => ({ ...d, name: userData.user.displayName! }));
      setNameInitialized(true);
    }
  }, [userData, nameInitialized]);


  const canContinue = useCallback(() => {
    switch (step) {
      case 0: return data.name.trim().length > 0;
      case 1: return data.grade.length > 0;
      case 2: return data.learnerTypes.length > 0;
      case 3: return data.interests.length > 0;
      case 4: return data.strugglingTopic.trim().length > 0;
      default: return false;
    }
  }, [step, data]);

  const complete = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/onboarding/plan/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed");
      router.push("/onboarding/quiz");
    } catch {
      setSubmitting(false);
    }
  };

  const next = () => {
    if (step < 4) setStep(step + 1);
    else complete();
  };

  const toggleLearnerType = (label: string) => {
    setData((d) => ({
      ...d,
      learnerTypes: d.learnerTypes.includes(label)
        ? d.learnerTypes.filter((t) => t !== label)
        : [...d.learnerTypes, label],
    }));
  };

  const toggleSection = (key: string) => {
    setData((d) => ({
      ...d,
      interests: d.interests.includes(key)
        ? d.interests.filter((s) => s !== key)
        : [...d.interests, key],
    }));
  };

  const handleKeyDown = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === "Enter") {
      e.preventDefault();
      action();
    }
  };

  return (
    <div className="min-h-screen md:fixed md:inset-0 z-50 flex flex-col md:flex-row md:overflow-hidden bg-background">
      {/* Left column — media, updates per step */}
      {/* Mobile: top half (50vh), Desktop: left half full height */}
      <div className="relative h-[50vh] md:h-full w-full md:w-1/2 flex-shrink-0 overflow-hidden">
        {videoSources.map((src, i) => (
          <video
            key={i}
            src={src}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-600"
            style={{ opacity: i === step ? 1 : 0, zIndex: i === step ? 1 : 0 }}
            autoPlay
            loop
            muted
            playsInline
            onLoadedMetadata={(e) => { (e.target as HTMLVideoElement).playbackRate = 0.5; }}
          />
        ))}
        <div className="absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-black/25 to-transparent" />
        <Link
          href="/"
          className="absolute top-5 left-6 z-30 text-xl font-bold leading-none"
          style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif", color: "#f4f0e6", textDecoration: "none" }}
        >
          athena<span style={{ color: "#68b298" }}>.</span>
        </Link>
      </div>

      {/* Right column — form */}
      {/* Mobile: scrollable bottom section, Desktop: right half full height centered */}
      <div
        className="relative flex w-full md:w-1/2 flex-1 items-start md:items-center justify-center px-6 py-8"
        style={{ background: "linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 50%, #EDF6FF 100%)" }}
      >
        {/* Subtle blobs matching landing page right side */}
        <div className="absolute top-[20%] right-[15%] w-72 h-72 rounded-full bg-blue-400/5 blur-[80px] pointer-events-none" />
        <div className="absolute bottom-[20%] left-[10%] w-60 h-60 rounded-full bg-emerald-400/4 blur-[60px] pointer-events-none" />

        <div className="relative z-20 flex w-full max-w-md flex-col items-center text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="w-full"
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Step {step + 1} of 5
            </p>

            {step === 0 && (
              <>
                <h1 className="mb-2 text-3xl font-bold text-foreground sm:text-4xl">
                  What&apos;s Your Name?
                </h1>
                <p className="mb-1 text-muted-foreground">Every great journey begins with a name.</p>
                <p className="mb-8 font-semibold text-foreground">Let&apos;s get to know you.</p>
                <input
                  className="w-full rounded-xl border border-border bg-card px-5 py-4 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-athena-green/50"
                  placeholder="Type your name..."
                  value={data.name}
                  onChange={(e) => setData({ ...data, name: e.target.value })}
                  onKeyDown={(e) => handleKeyDown(e, () => canContinue() && next())}
                  autoFocus
                />
              </>
            )}

            {step === 1 && (
              <>
                <h1 className="mb-2 text-3xl font-bold text-foreground sm:text-4xl">
                  Where Are You in Your MCAT Journey?
                </h1>
                <p className="mb-1 text-muted-foreground">This helps us set the right starting point.</p>
                <p className="mb-8 font-semibold text-foreground">Pick the one that fits.</p>
                <div className="flex flex-col gap-3">
                  {MCAT_STAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      className={`rounded-xl border px-5 py-3.5 text-sm font-medium text-left transition-all ${
                        data.grade === opt
                          ? "border-athena-green/50 bg-athena-green/10 text-foreground"
                          : "border-border bg-card text-muted-foreground hover:border-athena-green/30"
                      }`}
                      onClick={() => setData({ ...data, grade: opt })}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h1 className="mb-2 text-3xl font-bold text-foreground sm:text-4xl">
                  How Do You Learn Best?
                </h1>
                <p className="mb-1 text-muted-foreground">Pick as many as fit you.</p>
                <p className="mb-8 font-semibold text-foreground">Everyone learns differently.</p>

                <div className="flex flex-col gap-3 w-full">
                  {LEARNER_TYPES.map((type) => {
                    const selected = data.learnerTypes.includes(type.label);
                    return (
                      <button
                        key={type.label}
                        onClick={() => toggleLearnerType(type.label)}
                        className={`flex items-center gap-3 rounded-xl border px-5 py-3.5 text-left transition-all ${
                          selected
                            ? "border-athena-green/50 bg-athena-green/10 text-foreground"
                            : "border-border bg-card text-muted-foreground hover:border-athena-green/30"
                        }`}
                      >
                        <div className="flex-1">
                          <span className="text-sm font-medium text-foreground">{type.label}</span>
                          <span className="ml-2 text-xs text-muted-foreground">{type.desc}</span>
                        </div>
                        {selected && <Check size={16} className="text-athena-green" />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h1 className="mb-2 text-3xl font-bold text-foreground sm:text-4xl">
                  Which MCAT Section Worries You Most?
                </h1>
                <p className="mb-1 text-muted-foreground">Select all that apply.</p>
                <p className="mb-8 font-semibold text-foreground">We&apos;ll focus your practice here.</p>
                <div className="grid grid-cols-2 gap-3">
                  {MCAT_SECTIONS.map((sec) => {
                    const selected = data.interests.includes(sec.key);
                    return (
                      <button
                        key={sec.key}
                        onClick={() => toggleSection(sec.key)}
                        className={`flex flex-col items-center rounded-xl border px-4 py-4 text-left transition-all ${
                          selected
                            ? "border-athena-green/50 bg-athena-green/10 text-foreground"
                            : "border-border bg-card text-muted-foreground hover:border-athena-green/30"
                        }`}
                      >
                        <span className="text-lg font-bold text-foreground">{sec.label}</span>
                        <span className="text-xs text-muted-foreground">{sec.desc}</span>
                        {selected && <Check size={14} className="mt-2 text-athena-green" />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <h1 className="mb-2 text-3xl font-bold text-foreground sm:text-4xl">
                  What&apos;s Your Biggest MCAT Challenge?
                </h1>
                <p className="mb-1 text-muted-foreground">
                  Tell us what you struggle with most. We&apos;ll build your path around it.
                </p>
                <p className="mb-8 font-semibold text-foreground">Be specific — it helps a lot.</p>
                <input
                  className="w-full rounded-xl border border-border bg-card px-5 py-4 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-athena-green/50"
                  placeholder="e.g. Running out of time in CARS, Biochemistry pathways..."
                  value={data.strugglingTopic}
                  onChange={(e) => setData({ ...data, strugglingTopic: e.target.value })}
                  onKeyDown={(e) => handleKeyDown(e, () => canContinue() && next())}
                  autoFocus
                />
              </>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex items-center gap-6">
          <button
            className="rounded-xl px-8 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40 shadow-[0_4px_12px_rgba(37,99,235,0.25)]"
            style={{ background: "linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa)" }}
            onClick={next}
            disabled={!canContinue() || submitting}
          >
            {submitting ? "Saving..." : step === 4 ? "Let's Go" : "Continue"}
          </button>
          <ProgressDots total={5} current={step} />
        </div>
        </div>
      </div>
    </div>
  );
}
