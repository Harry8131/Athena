"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import { motion } from "framer-motion";
import { Clock, BookOpen, Brain, FlaskConical, Microscope, ChevronRight, Trophy } from "lucide-react";
import { MCAT_SECTIONS } from "@/lib/mcat-sections";
import { toast } from "sonner";
import { MedicalLoader } from "@/components/onboarding/medical-loader";

const SECTION_ICONS = { cp: FlaskConical, cars: BookOpen, bb: Microscope, ps: Brain };

export default function FullMcatPage() {
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["full-mcat-status"],
    queryFn: () => fetch("/api/full-mcat").then((r) => r.json()),
    staleTime: 30_000,
  });

  const startMutation = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/full-mcat/start", { method: "POST" });
      const d = await r.json();
      if (!r.ok) throw d;
      return d;
    },
    onSuccess: (d) => {
      router.push(`/full-mcat/${d.attemptId}`);
    },
    onError: (err: any) => {
      if (err?.error === "cooldown") {
        toast.error("Test cooldown active. Come back later.");
      } else {
        toast.error("Failed to start test");
      }
    },
  });

  if (isLoading) {
    return <MedicalLoader />;
  }

  const { canTakeTest, nextAvailable, history, currentAttempt } = data ?? {};

  return (
    <div className="full-mcat-page relative min-h-screen text-foreground">
      <style dangerouslySetInnerHTML={{ __html: `
        .full-mcat-page {
          background: linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%) !important;
        }

        /* Top accent line */
        .full-mcat-accent-line {
          height: 3px;
          width: 100%;
          background: linear-gradient(to right, #2563EB, #10B981, #2563EB);
          position: fixed;
          top: 0;
          left: 0;
          z-index: 10;
        }

        /* Card base */
        .fmcat-glass,
        .fmcat-section-card,
        .fmcat-history-row {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
          border-radius: 1.25rem !important;
          transition: all 0.25s ease !important;
        }
        .fmcat-glass:hover,
        .fmcat-section-card:hover,
        .fmcat-history-row:hover {
          border-color: rgba(37,99,235,0.30) !important;
          box-shadow: 0 8px 24px rgba(37,99,235,0.10), 0 2px 8px rgba(15,23,42,0.06) !important;
          transform: translateY(-2px) !important;
        }

        /* Text */
        .fmcat-heading {
          color: var(--foreground) !important;
          font-weight: 800 !important;
        }
        .fmcat-subtext {
          color: var(--muted-foreground) !important;
        }
        .fmcat-muted {
          color: var(--muted-foreground) !important;
        }
        .fmcat-label {
          color: var(--foreground) !important;
        }

        /* Trophy icon wrapper */
        .fmcat-trophy-wrapper {
          background: rgba(16,185,129,0.08) !important;
          border: 1.5px solid rgba(16,185,129,0.25) !important;
          border-radius: 1rem !important;
        }

        /* Resume/Start/Cooldown box */
        .fmcat-action-box {
          background: rgba(37,99,235,0.05) !important;
          border: 1.5px solid rgba(37,99,235,0.25) !important;
          border-radius: 1.25rem !important;
        }
        .fmcat-cooldown-box {
          background: var(--card) !important;
          border: 1px solid var(--border) !important;
          border-radius: 1.25rem !important;
        }

        /* Start button */
        .fmcat-start-btn {
          width: 100%;
          padding: 1.1rem 0;
          background: linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa) !important;
          color: #ffffff !important;
          font-weight: 800 !important;
          font-size: 1rem !important;
          border-radius: 1rem !important;
          transition: all 0.25s ease !important;
          cursor: pointer;
          letter-spacing: 0.04em;
          position: relative;
          overflow: hidden;
        }
        .fmcat-start-btn:hover {
          box-shadow: 0 6px 20px rgba(37,99,235,0.35) !important;
          transform: translateY(-2px) !important;
        }
        .fmcat-start-btn:disabled {
          opacity: 0.55 !important;
          cursor: not-allowed !important;
          transform: none !important;
        }

        /* Resume button */
        .fmcat-resume-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.55rem 1.1rem;
          background: linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa) !important;
          color: #ffffff !important;
          font-weight: 700 !important;
          font-size: 0.875rem !important;
          border-radius: 0.75rem !important;
          transition: all 0.2s ease !important;
          cursor: pointer;
        }
        .fmcat-resume-btn:hover {
          box-shadow: 0 4px 14px rgba(37,99,235,0.30) !important;
          transform: translateY(-1px) !important;
        }

        /* Past tests section heading */
        .fmcat-section-heading {
          color: #10B981 !important;
          font-size: 0.7rem !important;
          font-weight: 700 !important;
          letter-spacing: 0.12em !important;
          text-transform: uppercase !important;
        }

        /* Score text */
        .fmcat-score-main {
          color: var(--foreground) !important;
          font-weight: 700 !important;
        }
        .fmcat-score-section {
          color: var(--muted-foreground) !important;
        }
        .fmcat-score-section-val {
          color: var(--foreground) !important;
          font-weight: 600 !important;
        }
      `}} />

      {/* Fixed accent line */}
      <div className="full-mcat-accent-line" />

      {/* Page Content */}
      <div className="relative z-[1] max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8 sm:mb-12">
          <div className="fmcat-trophy-wrapper w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-5">
            <Trophy size={26} className="text-[#10B981]" />
          </div>
          <h1 className="fmcat-heading text-3xl sm:text-4xl mb-3">Full MCAT Practice Test</h1>
          <p className="fmcat-subtext text-sm sm:text-base">230 questions · 4 sections · ~6.5 hours · Scored 472–528</p>
        </motion.div>

        {/* Sections Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {(Object.entries(MCAT_SECTIONS) as any[]).map(([key, s], idx) => {
            const Icon = SECTION_ICONS[key as keyof typeof SECTION_ICONS];
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.07 }}
                className="fmcat-section-card p-5"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-muted" style={{ borderRadius: '0.5rem', padding: '0.4rem' }}>
                    <Icon size={16} className={s.color} />
                  </div>
                  <span className={`text-sm font-bold ${s.color}`}>{s.short}</span>
                </div>
                <p className="fmcat-label text-sm font-semibold leading-snug mb-1">{s.label}</p>
                <p className="fmcat-muted text-xs">{s.questions} questions · {Math.round(s.timeSeconds / 60)} min</p>
              </motion.div>
            );
          })}
        </div>

        {/* Resume / Start / Cooldown */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}>
          {currentAttempt ? (
            <div className="fmcat-action-box p-4 sm:p-5 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
              <div>
                <p className="text-[#2563EB] font-bold text-base">Test In Progress</p>
                <p className="fmcat-muted text-sm mt-1">Section: {currentAttempt.current_section?.toUpperCase()} · Q{currentAttempt.current_question + 1}</p>
              </div>
              <button
                onClick={() => router.push(`/full-mcat/${currentAttempt.id}`)}
                className="fmcat-resume-btn"
              >
                Resume <ChevronRight size={14} />
              </button>
            </div>
          ) : canTakeTest ? (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => startMutation.mutate()}
              disabled={startMutation.isPending}
              className="fmcat-start-btn mb-6"
            >
              {startMutation.isPending ? "Starting..." : "Begin Full MCAT Test →"}
            </motion.button>
          ) : (
            <div className="fmcat-cooldown-box p-6 text-center mb-6">
              <div className="bg-muted" style={{ borderRadius: '50%', width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <Clock size={22} className="text-muted-foreground" />
              </div>
              <p className="fmcat-subtext font-semibold text-sm mb-1">Next test available</p>
              <p className="text-[#2563EB] font-bold text-lg">
                {nextAvailable ? new Date(nextAvailable).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "—"}
              </p>
              <p className="fmcat-muted text-xs mt-2">Tests are available every 2 weeks</p>
            </div>
          )}
        </motion.div>

        {/* History */}
        {history?.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-8">
            <h2 className="fmcat-section-heading mb-4">Past Tests</h2>
            <div className="space-y-3">
              {history.map((h: any, idx: number) => (
                <motion.button
                  key={h.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.38 + idx * 0.06 }}
                  onClick={() => router.push(`/full-mcat/${h.id}/results`)}
                  className="fmcat-history-row flex items-center justify-between p-3 sm:p-4"
                >
                  <div className="text-left">
                    <p className="fmcat-score-main text-sm sm:text-base">{h.total_score ?? "—"} / 528</p>
                    <p className="fmcat-muted text-xs mt-0.5">{new Date(h.completed_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm">
                    {["cp", "cars", "bb", "ps"].map((s) => (
                      <span key={s} className="fmcat-score-section hidden sm:inline">
                        {s.toUpperCase()}: <span className="fmcat-score-section-val">{h[`${s}_score`] ?? "—"}</span>
                      </span>
                    ))}
                    <span className="fmcat-score-main text-xs sm:hidden font-bold">{h.total_score ?? "—"}</span>
                    <ChevronRight size={14} className="text-muted-foreground" />
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
