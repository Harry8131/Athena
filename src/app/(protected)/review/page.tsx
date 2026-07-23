"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, CheckCircle, XCircle, ArrowRight } from "lucide-react";
import { MathContent } from "@/components/quiz/math-content";

// Split a long single-paragraph explanation into shorter, scannable chunks.
function splitExplanation(text: string): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [text];
  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    if ((current + s).length > 180 && current) {
      chunks.push(current.trim());
      current = s;
    } else {
      current += s;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const fadeUp = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

type Option = { id: number; text: string };

type WrongAnswer = {
  id: string;
  questDate: string;
  questionText: string;
  options: Option[];
  correctOption: number;
  selectedOption: number | null;
  explanation: string;
  passageText: string | null;
  difficultyLevel: number;
  wrongAttempts: number;
  subtopicName: string;
  topicName: string;
  subtopicSlug: string | null;
  topicSlug: string | null;
};

type WeakTopic = { name: string; slug: string; accuracy: number; total: number };
type SectionAccuracy = { section: string; accuracy: number; total: number };

type ReviewData = {
  wrongAnswers: WrongAnswer[];
  weakTopics: WeakTopic[];
  sectionAccuracy: SectionAccuracy[];
};

function WrongAnswerCard({ item }: { item: WrongAnswer }) {
  const [open, setOpen] = useState(false);

  const getOptionLabel = (idx: number) => String.fromCharCode(65 + idx);

  return (
    <div className="review-card-inner border-transparent bg-transparent">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-start justify-between gap-4 p-4 text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 mb-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="topic-label text-xs font-medium">{item.topicName}</span>
              <span className="sep-dot text-xs">·</span>
              <span className="subtopic-label text-xs">{item.subtopicName}</span>
            </div>
            <div className="flex items-center gap-2 sm:ml-auto">
              {item.wrongAttempts > 0 && (
                <span className="wrong-badge rounded px-1.5 py-0.5 text-[10px] font-medium shrink-0">
                  {item.wrongAttempts}× wrong
                </span>
              )}
            </div>
          </div>
          <p className="question-preview text-sm line-clamp-2">{item.questionText}</p>
        </div>
        <div className="shrink-0 mt-1">
          {open ? <ChevronUp className="chevron-icon h-4 w-4" /> : <ChevronDown className="chevron-icon h-4 w-4" />}
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="expand-body p-4 space-y-4">
              {/* Passage */}
              {item.passageText && (
                <div className="passage-box p-3">
                  <p className="section-label mb-1 text-xs font-semibold uppercase tracking-wider">Passage</p>
                  <div className="max-h-40 overflow-y-auto text-sm leading-relaxed">
                    <MathContent content={item.passageText} />
                  </div>
                </div>
              )}

              {/* Question */}
              <div className="option-item text-sm">
                <MathContent content={item.questionText} />
              </div>

              {/* Options */}
              <div className="space-y-2">
                {item.options.map((opt, idx) => {
                  const isCorrect = idx === item.correctOption;
                  const isSelected = idx === item.selectedOption;
                  return (
                    <div
                      key={idx}
                      className={`option-item flex items-start gap-2 rounded p-2 text-sm ${
                        isCorrect
                          ? "bg-green-500/10 border border-green-500/30"
                          : isSelected
                          ? "bg-red-500/10 border border-red-500/30"
                          : "option-neutral border"
                      }`}
                    >
                      <span className="shrink-0 font-medium">
                        {isCorrect ? (
                          <CheckCircle className="h-4 w-4 text-[#10B981] mt-0.5" />
                        ) : isSelected ? (
                          <XCircle className="h-4 w-4 text-red-400 mt-0.5" />
                        ) : (
                          <span className="subtopic-label">{getOptionLabel(idx)}.</span>
                        )}
                      </span>
                      <MathContent content={typeof opt === "string" ? opt : opt.text} />
                    </div>
                  );
                })}
              </div>

              {/* Explanation */}
              {item.explanation && (
                <div className="explanation-box p-3">
                  <p className="section-label mb-1 text-xs font-semibold uppercase tracking-wider">Explanation</p>
                  <div className="space-y-2 text-sm">
                    {splitExplanation(item.explanation).map((chunk, i) => (
                      <MathContent key={i} content={chunk} />
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <p className="quest-date text-xs">Quest date: {item.questDate}</p>
                {item.topicSlug && item.subtopicSlug && (
                  <Link
                    href={`/learning/${item.topicSlug}/${item.subtopicSlug}`}
                    className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-all hover:scale-105 shrink-0"
                    style={{ background: "linear-gradient(135deg, #10B981, #059669)" }}
                  >
                    Practice this topic <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ReviewPage() {
  const { data, isLoading, isError } = useQuery<ReviewData>({
    queryKey: ["review"],
    queryFn: () => fetch("/api/review").then((r) => { if (!r.ok) throw new Error("Failed"); return r.json(); }),
    staleTime: 60_000,
  });

  useEffect(() => { if (isError) toast.error("Failed to load review data"); }, [isError]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-6 py-10 space-y-5">
          <div className="h-8 w-36 rounded-xl animate-pulse bg-muted" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[1,2,3,4].map(i => <div key={i} className="h-20 rounded-2xl border border-border bg-muted animate-pulse" />)}
          </div>
          <div className="h-48 rounded-2xl border border-border bg-muted animate-pulse" />
          {[1,2,3].map(i => <div key={i} className="h-20 rounded-2xl border border-border bg-muted animate-pulse" />)}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { wrongAnswers, weakTopics, sectionAccuracy } = data;

  return (
    <div className="review-page relative min-h-screen">
      <style dangerouslySetInnerHTML={{ __html: `
        .review-page {
          background: linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%) !important;
        }

        /* Header text */
        .review-page .review-label {
          color: #10B981 !important;
          letter-spacing: 0.12em !important;
        }

        .review-page h1 {
          color: var(--foreground) !important;
        }

        .review-page .review-subtitle {
          color: var(--muted-foreground) !important;
        }

        /* Wrong answer cards */
        .review-card {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          border-radius: 12px !important;
          color: var(--foreground) !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
          transition: box-shadow 0.2s ease, border-color 0.2s ease !important;
          overflow: hidden !important;
        }

        .review-card:hover {
          border-color: rgba(37,99,235,0.30) !important;
          box-shadow: 0 8px 24px rgba(37,99,235,0.10), 0 2px 8px rgba(15,23,42,0.06) !important;
        }

        .review-card button {
          color: var(--foreground) !important;
        }

        .review-card .topic-label {
          color: #10B981 !important;
        }

        .review-card .sep-dot {
          color: var(--muted-foreground) !important;
        }

        .review-card .subtopic-label {
          color: var(--muted-foreground) !important;
        }

        .review-card .wrong-badge {
          background: rgba(239, 68, 68, 0.10) !important;
          color: #dc2626 !important;
          border: 1px solid rgba(239, 68, 68, 0.25) !important;
        }

        .review-card .level-label {
          color: var(--muted-foreground) !important;
        }

        .review-card .question-preview {
          color: var(--foreground) !important;
        }

        .review-card .chevron-icon {
          color: var(--muted-foreground) !important;
        }

        .review-card .expand-body {
          border-top: 1px solid var(--border) !important;
        }

        .review-card .passage-box {
          background: var(--muted) !important;
          border: 1px solid var(--border) !important;
          border-radius: 8px !important;
          color: var(--foreground) !important;
        }

        .review-card .passage-box .section-label {
          color: #10B981 !important;
        }

        .review-card .option-item {
          color: var(--foreground) !important;
        }

        .review-card .option-item * {
          color: var(--foreground) !important;
        }

        .review-card .option-neutral {
          border-color: var(--border) !important;
        }

        .review-card .explanation-box {
          background: var(--muted) !important;
          border: 1px solid var(--border) !important;
          border-radius: 8px !important;
          color: var(--foreground) !important;
        }

        .review-card .explanation-box * {
          color: var(--foreground) !important;
        }

        .review-card .explanation-box .section-label {
          color: #2563EB !important;
        }

        .review-card .quest-date {
          color: var(--muted-foreground) !important;
        }

        /* Sidebar panels */
        .review-sidebar-panel {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          border-radius: 12px !important;
          color: var(--foreground) !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
        }

        .review-sidebar-panel .panel-heading {
          color: #10B981 !important;
        }

        .review-sidebar-panel .section-name {
          color: var(--foreground) !important;
        }

        .review-sidebar-panel .section-pct {
          color: var(--muted-foreground) !important;
        }

        .review-sidebar-panel .progress-track {
          background: var(--muted) !important;
          border-radius: 999px !important;
          overflow: hidden !important;
        }

        .review-sidebar-panel .topic-name {
          color: var(--foreground) !important;
        }

        .review-sidebar-panel .topic-meta {
          color: var(--muted-foreground) !important;
        }

        .review-sidebar-panel .hint-text {
          color: var(--muted-foreground) !important;
        }

        /* Empty state */
        .review-empty {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          border-radius: 12px !important;
          color: var(--foreground) !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
        }

        .review-empty .empty-sub {
          color: var(--muted-foreground) !important;
        }
      `}} />

      <div className="relative z-10 p-6 pt-8">
        <motion.div className="mx-auto max-w-5xl" variants={stagger} initial="hidden" animate="show">

          {/* Header */}
          <motion.div variants={fadeUp} className="mb-6">
            <p className="review-label text-xs font-semibold uppercase tracking-widest">Review</p>
            <h1 className="text-2xl font-bold tracking-tight mt-0.5">Wrong Answer Review</h1>
            <p className="review-subtitle text-sm mt-1">Last 30 days · {wrongAnswers.length} wrong answers</p>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">

            {/* Left — Wrong Answer Cards */}
            <motion.div variants={fadeUp} className="space-y-3 lg:col-span-3">
              {wrongAnswers.length === 0 ? (
                <div className="review-empty p-8 text-center">
                  <CheckCircle className="mx-auto mb-3 h-10 w-10 text-[#10B981]" />
                  <p className="font-semibold text-foreground">No wrong answers!</p>
                  <p className="empty-sub text-sm mt-1">
                    You have answered all recent quest questions correctly. Keep it up!
                  </p>
                </div>
              ) : (
                wrongAnswers.map((item) => (
                  <div key={item.id} className="review-card">
                    <WrongAnswerCard item={item} />
                  </div>
                ))
              )}
            </motion.div>

            {/* Right — Weakness Analysis */}
            <div className="space-y-5 lg:col-span-2">

              {/* Section Accuracy */}
              {sectionAccuracy.length > 0 && (
                <motion.div variants={fadeUp} className="review-sidebar-panel p-5">
                  <p className="panel-heading mb-4 text-xs font-semibold uppercase tracking-widest">Section Accuracy</p>
                  <div className="space-y-3">
                    {sectionAccuracy.map((s) => (
                      <div key={s.section}>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="section-name text-sm font-medium">{s.section}</span>
                          <span className="section-pct text-xs">{s.accuracy}%</span>
                        </div>
                        <div className="progress-track h-2 w-full">
                          <div
                            className={`h-full rounded-full transition-all ${s.accuracy >= 70 ? "bg-[#10B981]" : s.accuracy >= 50 ? "bg-[#2563EB]" : "bg-red-400"}`}
                            style={{ width: `${s.accuracy}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Weak Topics / Focus Areas */}
              <motion.div variants={fadeUp} className="review-sidebar-panel p-5">
                <p className="panel-heading mb-4 text-xs font-semibold uppercase tracking-widest">Focus Areas</p>
                {weakTopics.length === 0 ? (
                  <p className="hint-text text-sm">Complete more quests to see weak areas.</p>
                ) : (
                  <div className="space-y-3">
                    {weakTopics.map((t) => (
                      <div key={t.slug}>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="topic-name text-xs font-medium truncate max-w-[140px]">{t.name}</span>
                          <span className="topic-meta text-xs">{t.accuracy}% · {t.total} attempts</span>
                        </div>
                        <div className="progress-track h-1.5 w-full">
                          <div
                            className={`h-full rounded-full transition-all ${t.accuracy >= 70 ? "bg-[#10B981]" : t.accuracy >= 50 ? "bg-[#2563EB]" : "bg-red-400"}`}
                            style={{ width: `${t.accuracy}%` }}
                          />
                        </div>
                      </div>
                    ))}
                    <p className="hint-text pt-1 text-xs">
                      These topics need the most practice based on your quest history.
                    </p>
                  </div>
                )}
              </motion.div>

            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
