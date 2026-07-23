"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import { useState, useEffect, useCallback } from "react";
import { MCAT_SECTIONS, SECTION_ORDER, McatSection } from "@/lib/mcat-sections";
import { Clock, ChevronLeft, ChevronRight, CheckCircle, Trophy, PauseCircle } from "lucide-react";
import { MathContent } from "@/components/quiz/math-content";
import { toast } from "sonner";
import { MedicalLoader } from "@/components/onboarding/medical-loader";

function formatTime(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

// A section's countdown must survive a page refresh — otherwise reloading
// silently resets the clock to the full time limit every time. The deadline
// (not the remaining seconds) is what gets persisted, so time keeps moving
// even while the page is closed.
function getOrCreateSectionDeadline(attemptId: string, section: McatSection): number {
  const key = `mcat-section-deadline-${attemptId}-${section}`;
  const stored = typeof window !== "undefined" ? localStorage.getItem(key) : null;
  const parsed = stored ? Number(stored) : NaN;
  if (!Number.isNaN(parsed)) return parsed;

  const deadline = Date.now() + MCAT_SECTIONS[section].timeSeconds * 1000;
  if (typeof window !== "undefined") localStorage.setItem(key, String(deadline));
  return deadline;
}

function remainingSeconds(deadline: number): number {
  return Math.max(0, Math.round((deadline - Date.now()) / 1000));
}

export default function McatTestPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["mcat-attempt", attemptId],
    queryFn: () => fetch(`/api/full-mcat/${attemptId}`).then((r) => r.json()),
    staleTime: Infinity,
  });

  const [currentSection, setCurrentSection] = useState<McatSection>("cp");
  const [currentQ, setCurrentQ] = useState(0);
  const [selections, setSelections] = useState<Record<string, Record<number, number>>>({});
  const [timeLeft, setTimeLeft] = useState<number>(MCAT_SECTIONS.cp.timeSeconds);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [sectionSubmitted, setSectionSubmitted] = useState<Set<McatSection>>(new Set());
  const [showConfirm, setShowConfirm] = useState(false);

  // Initialize from saved attempt
  useEffect(() => {
    if (!data?.attempt) return;
    const a = data.attempt;
    if (a.current_section && a.current_section !== "done") {
      setCurrentSection(a.current_section as McatSection);
      setCurrentQ(a.current_question ?? 0);
    }
    const sectionKey = (a.current_section ?? "cp") as McatSection;
    setTimeLeft(remainingSeconds(getOrCreateSectionDeadline(attemptId, sectionKey)));

    // Restore saved selections
    const saved: Record<string, Record<number, number>> = {};
    for (const ans of (data.answers ?? [])) {
      if (ans.selected_option != null) {
        if (!saved[ans.section]) saved[ans.section] = {};
        saved[ans.section][ans.order_index] = ans.selected_option;
      }
    }
    setSelections(saved);
  }, [data]);

  // Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(interval); handleSectionEnd(); return 0; }
        return t - 1;
      });
      setTotalElapsed((e) => e + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [currentSection]);

  const answerMutation = useMutation({
    mutationFn: async (body: any) => {
      const r = await fetch(`/api/full-mcat/${attemptId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error("Failed to save answer");
      return r.json();
    },
    onError: () => toast.error("Your answer didn't save — please select it again."),
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      fetch(`/api/full-mcat/${attemptId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeElapsed: totalElapsed }),
      }).then((r) => r.json()),
    onSuccess: () => router.push(`/full-mcat/${attemptId}/results`),
    onError: () => toast.error("Failed to submit"),
  });

  const sectionAnswers = data?.answers?.filter((a: any) => a.section === currentSection) ?? [];
  const totalInSection = MCAT_SECTIONS[currentSection].questions;
  const currentAnswer = sectionAnswers[currentQ];

  function selectOption(option: number) {
    setSelections((prev) => ({
      ...prev,
      [currentSection]: { ...(prev[currentSection] ?? {}), [currentQ]: option },
    }));
    answerMutation.mutate({
      section: currentSection,
      orderIndex: currentQ,
      selectedOption: option,
    });
  }

  function handleSectionEnd() {
    setSectionSubmitted((prev) => new Set([...prev, currentSection]));
    const nextIdx = SECTION_ORDER.indexOf(currentSection) + 1;
    if (nextIdx < SECTION_ORDER.length) {
      const next = SECTION_ORDER[nextIdx];
      setCurrentSection(next);
      setCurrentQ(0);
      setTimeLeft(remainingSeconds(getOrCreateSectionDeadline(attemptId, next)));
    } else {
      setShowConfirm(true);
    }
  }

  if (isLoading || !data) {
    return <MedicalLoader />;
  }

  const sec = MCAT_SECTIONS[currentSection];
  const selectedForCurrent = selections[currentSection]?.[currentQ];
  const answeredInSection = Object.keys(selections[currentSection] ?? {}).length;
  const options: string[] = currentAnswer?.problems?.options ?? [];
  const isUrgent = timeLeft < 300;

  return (
    <div className="mcat-test-page min-h-screen text-foreground flex flex-col">
      <style dangerouslySetInnerHTML={{ __html: `
        .mcat-test-page {
          background: linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%) !important;
        }

        /* Top accent line */
        .mcat-accent-line {
          height: 3px;
          background: linear-gradient(to right, #2563EB, #10B981, #2563EB);
          position: relative;
          z-index: 20;
        }

        /* Sticky top bar */
        .mcat-top-bar {
          background: #ffffff !important;
          border-bottom: 1px solid #E5E7EB !important;
        }

        /* Section nav tabs */
        .mcat-section-nav {
          background: #ffffff !important;
          border-bottom: 1px solid #E5E7EB !important;
        }
        .mcat-section-tab-active {
          border-bottom: 2px solid #10B981 !important;
          color: #10B981 !important;
        }
        .mcat-section-tab-done {
          color: var(--muted-foreground) !important;
        }
        .mcat-section-tab-pending {
          color: var(--muted-foreground) !important;
          opacity: 0.5 !important;
        }

        /* Question area */
        .mcat-question-area {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
          border-radius: 1.75rem !important;
          height: min(500px, calc(100vh - 260px)) !important;
          max-height: min(500px, calc(100vh - 260px)) !important;
          overflow-y: auto !important;
          scroll-behavior: smooth !important;
          scrollbar-gutter: stable !important;
        }
        @media (max-width: 639px) {
          .mcat-question-area {
            height: calc(100vh - 220px) !important;
            max-height: calc(100vh - 220px) !important;
            border-radius: 1.25rem !important;
          }
        }
        .mcat-question-area::-webkit-scrollbar {
          width: 4px;
        }
        .mcat-question-area::-webkit-scrollbar-thumb {
          background: rgba(37,99,235,0.20);
          border-radius: 99px;
        }

        /* Question text */
        .mcat-question-text {
          color: var(--foreground) !important;
        }
        .mcat-question-text p, .mcat-question-text span {
          color: var(--foreground) !important;
        }

        /* Option buttons */
        .mcat-option {
          background: #ffffff !important;
          border: 2px solid #E5E7EB !important;
          border-radius: 0.875rem !important;
          color: var(--foreground) !important;
          transition: all 0.2s ease !important;
        }
        .mcat-option:hover:not(:disabled) {
          background: rgba(37,99,235,0.05) !important;
          border-color: rgba(37,99,235,0.35) !important;
          transform: translateX(3px) !important;
        }
        .mcat-option-selected {
          background: rgba(37,99,235,0.08) !important;
          border-color: #2563EB !important;
        }
        .mcat-option-selected * {
          color: var(--foreground) !important;
        }

        /* Option letter badge */
        .mcat-option-letter {
          border: 1px solid #E5E7EB !important;
          color: var(--muted-foreground) !important;
          background: var(--muted) !important;
          border-radius: 50% !important;
          font-weight: 700 !important;
        }
        .mcat-option-letter-selected {
          background: #2563EB !important;
          border-color: #2563EB !important;
          color: #ffffff !important;
        }

        /* Hint text */
        .mcat-hint {
          color: var(--muted-foreground) !important;
          font-style: italic !important;
        }

        /* Bottom bar */
        .mcat-bottom-bar {
          background: #ffffff !important;
          border-top: 1px solid #E5E7EB !important;
        }

        /* Prev button */
        .mcat-prev-btn {
          display: flex; align-items: center; gap: 0.25rem;
          padding: 0.5rem 0.75rem;
          border-radius: 0.625rem;
          border: none !important;
          background: linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa) !important;
          color: #ffffff !important;
          font-size: 0.75rem;
          transition: all 0.2s ease;
          cursor: pointer;
        }
        @media (min-width: 640px) {
          .mcat-prev-btn {
            gap: 0.375rem;
            padding: 0.5rem 1rem;
            font-size: 0.875rem;
          }
        }
        .mcat-prev-btn:hover:not(:disabled) {
          box-shadow: 0 4px 14px rgba(37,99,235,0.30) !important;
          transform: translateY(-1px) !important;
        }
        .mcat-prev-btn:disabled {
          opacity: 0.40 !important;
          cursor: not-allowed !important;
        }

        /* Next button */
        .mcat-next-btn {
          display: flex; align-items: center; gap: 0.25rem;
          padding: 0.5rem 0.75rem;
          border-radius: 0.625rem;
          background: linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa) !important;
          border: none !important;
          color: #ffffff !important;
          font-size: 0.75rem;
          transition: all 0.2s ease;
          cursor: pointer;
        }
        @media (min-width: 640px) {
          .mcat-next-btn {
            gap: 0.375rem;
            padding: 0.5rem 1.1rem;
            font-size: 0.875rem;
          }
        }
        .mcat-next-btn:hover {
          box-shadow: 0 4px 14px rgba(37,99,235,0.30) !important;
          transform: translateX(2px) !important;
        }

        /* Submit / Next Section button */
        .mcat-submit-btn {
          display: flex; align-items: center; gap: 0.25rem;
          padding: 0.5rem 0.85rem;
          border-radius: 0.625rem;
          background: linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa) !important;
          color: #ffffff !important;
          font-size: 0.75rem;
          font-weight: 700 !important;
          transition: all 0.2s ease;
          cursor: pointer;
        }
        @media (min-width: 640px) {
          .mcat-submit-btn {
            gap: 0.375rem;
            padding: 0.5rem 1.25rem;
            font-size: 0.875rem;
          }
        }
        .mcat-submit-btn:hover {
          box-shadow: 0 6px 18px rgba(37,99,235,0.30) !important;
          transform: translateY(-1px) !important;
        }

        /* Timer urgent */
        .mcat-timer-urgent {
          color: #dc2626 !important;
        }
        .mcat-timer-normal {
          color: var(--foreground) !important;
        }

        /* Progress text */
        .mcat-progress-text {
          color: var(--muted-foreground) !important;
        }
        .mcat-progress-answered {
          color: #10B981 !important;
        }

        /* Confirm modal backdrop */
        .mcat-modal-backdrop {
          background: rgba(0,0,0,0.40) !important;
        }

        /* Confirm modal card */
        .mcat-modal-card {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          box-shadow: 0 16px 40px rgba(15,23,42,0.18) !important;
          border-radius: 1.5rem !important;
        }
        .mcat-modal-title {
          color: var(--foreground) !important;
          font-weight: 600 !important;
        }
        .mcat-modal-subtitle {
          color: var(--muted-foreground) !important;
        }

        /* Modal cancel button */
        .mcat-modal-cancel {
          flex: 1; padding: 0.625rem 0;
          border: 1px solid #E5E7EB !important;
          background: var(--muted) !important;
          color: var(--muted-foreground) !important;
          border-radius: 0.75rem !important;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .mcat-modal-cancel:hover {
          background: #ffffff !important;
          color: var(--foreground) !important;
          border-color: rgba(37,99,235,0.30) !important;
        }

        /* Modal confirm button */
        .mcat-modal-confirm {
          flex: 1; padding: 0.625rem 0;
          background: linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa) !important;
          color: #ffffff !important;
          border-radius: 0.75rem !important;
          font-size: 0.875rem;
          font-weight: 700 !important;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .mcat-modal-confirm:hover:not(:disabled) {
          box-shadow: 0 6px 18px rgba(37,99,235,0.30) !important;
        }
        .mcat-modal-confirm:disabled {
          opacity: 0.55 !important;
          cursor: not-allowed !important;
        }

        /* Trophy wrapper */
        .mcat-trophy-glow {
          background: rgba(16,185,129,0.08) !important;
          border: 1.5px solid rgba(16,185,129,0.25) !important;
          border-radius: 50% !important;
          width: 64px; height: 64px;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 1rem;
        }
      `}} />

      {/* Top accent line */}
      <div className="mcat-accent-line" />

      {/* Top bar */}
      <div className="mcat-top-bar sticky top-0 z-10 px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-4">
          <span className={`text-sm font-bold ${sec.color}`}>{sec.short}</span>
          <span className="text-xs sm:text-sm hidden sm:inline text-muted-foreground">{sec.label}</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-6">
          <span className="mcat-progress-text text-xs sm:text-sm">
            Q {currentQ + 1} / {totalInSection}
          </span>
          <div className={`flex items-center gap-1 sm:gap-1.5 font-mono font-bold text-xs sm:text-sm ${isUrgent ? "mcat-timer-urgent" : "mcat-timer-normal"}`}>
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            {formatTime(timeLeft)}
          </div>
          <button 
            onClick={() => router.push("/dashboard")}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors ml-1 sm:ml-2 border border-border px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg hover:bg-muted shadow-sm"
          >
            <PauseCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Pause & Exit</span>
          </button>
        </div>
      </div>

      {/* Section nav */}
      <div className="mcat-section-nav flex relative z-[5]">
        {SECTION_ORDER.map((s, i) => {
          const active = s === currentSection;
          const done = sectionSubmitted.has(s) || SECTION_ORDER.indexOf(currentSection) > i;
          return (
            <div
              key={s}
              className={`flex-1 py-2.5 text-center text-[10px] sm:text-xs font-semibold transition-all ${
                active ? "mcat-section-tab-active" :
                done ? "mcat-section-tab-done" : "mcat-section-tab-pending"
              }`}
            >
              {MCAT_SECTIONS[s].short}
            </div>
          );
        })}
      </div>

      {/* Question content */}
      <div className="flex-1 relative z-[1] max-w-3xl mx-auto w-full px-3 sm:px-6 py-4 sm:py-8">
        <div className="mcat-question-area p-4 sm:p-7 mb-6">
          <div className="mcat-question-text text-sm sm:text-base leading-relaxed mb-6 sm:mb-7">
            <MathContent content={currentAnswer?.problems?.question_text ?? "Loading..."} className="[&_p]:text-sm sm:[&_p]:text-base" />
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            {options.map((opt: string, i: number) => {
              const letter = ["A", "B", "C", "D"][i];
              const selected = selectedForCurrent === i;
              return (
                <button
                  key={i}
                  onClick={() => selectOption(i)}
                  className={`mcat-option w-full flex items-start gap-2 sm:gap-3 p-3 sm:p-4 text-left ${selected ? "mcat-option-selected" : ""}`}
                >
                  <span className={`w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center text-[10px] sm:text-xs shrink-0 mt-0.5 ${selected ? "mcat-option-letter-selected" : "mcat-option-letter"}`}>
                    {letter}
                  </span>
                  <span className="text-xs sm:text-sm leading-relaxed flex-1">
                    <MathContent content={opt} className="[&_p]:my-0" />
                  </span>
                </button>
              );
            })}
          </div>

          {currentAnswer?.problems?.hint && (
            <p className="mcat-hint text-xs mt-5">
              <MathContent content={`Hint: ${currentAnswer.problems.hint}`} className="[&_p]:my-0" />
            </p>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="mcat-bottom-bar sticky bottom-0 z-10 px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-between sm:relative">
        {/* Progress — left on mobile, absolute center on desktop */}
        <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs sm:absolute sm:left-1/2 sm:-translate-x-1/2 sm:pointer-events-none">
          <CheckCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#10B981] shrink-0" />
          <span className="mcat-progress-answered font-semibold">{answeredInSection}</span>
          <span className="mcat-progress-text">/ {totalInSection} <span className="hidden sm:inline">answered</span></span>
        </div>

        {/* Right Side Buttons */}
        <div className="flex items-center gap-2 sm:gap-3 sm:ml-auto relative z-10">
          <button
            onClick={() => setCurrentQ((q) => Math.max(0, q - 1))}
            disabled={currentQ === 0}
            className="mcat-prev-btn"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Previous
          </button>

          {currentQ < totalInSection - 1 ? (
            <button
              onClick={() => setCurrentQ((q) => q + 1)}
              className="mcat-next-btn"
            >
              Next <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          ) : (
            <button
              onClick={handleSectionEnd}
              className="mcat-submit-btn"
            >
              {SECTION_ORDER.indexOf(currentSection) < SECTION_ORDER.length - 1
                ? `Next Section →`
                : "Submit Test →"}
            </button>
          )}
        </div>
      </div>

      {/* Submit confirmation modal */}
      {showConfirm && (
        <div className="mcat-modal-backdrop fixed inset-0 flex items-center justify-center z-50 p-6">
          <div className="mcat-modal-card p-8 max-w-sm w-full text-center">
            <div className="mcat-trophy-glow">
              <Trophy size={30} className="text-[#10B981]" />
            </div>
            <h2 className="mcat-modal-title text-lg mb-2">Submit Your Test?</h2>
            <p className="mcat-modal-subtitle text-sm mb-7">All 4 sections complete. Your scores will be calculated.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="mcat-modal-cancel"
              >
                Review
              </button>
              <button
                onClick={() => submitMutation.mutate()}
                disabled={submitMutation.isPending}
                className="mcat-modal-confirm"
              >
                {submitMutation.isPending ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
