"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { MedicalLoader } from "@/components/onboarding/medical-loader";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  Target,
  Lightbulb,
  AlertTriangle,
  Sparkles,
  ClipboardList,
  ArrowRight,
  Zap,
} from "lucide-react";
import { useMyLearningTopic } from "@/hooks/use-my-learning-topic";

type CustomTopic = {
  id: string;
  title: string;
  description: string;
  learningObjectives: string[];
  tipsAndTricks: string[];
  commonMistakes: { mistake: string; correction: string; why: string }[];
};

type CustomQuestion = {
  id: string;
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function MyLearningTopicPage() {
  const params = useParams<{ topicId: string }>();

  const { data, isLoading } = useMyLearningTopic(params.topicId);

  if (isLoading) {
    return <MedicalLoader />;
  }

  if (!data) return null;

  const topic: CustomTopic = data.topic;
  const questions: CustomQuestion[] = data.questions;

  return (
    <div className="mylearning-topic-page min-h-screen relative pb-16 bg-background">
      <style dangerouslySetInnerHTML={{ __html: `
        .mylearning-topic-page {
          color: var(--foreground) !important;
        }

        /* ── Header details ── */
        .mylearning-topic-page .topic-badge {
          background: rgba(59, 130, 246, 0.08) !important;
          border: 1px solid rgba(59, 130, 246, 0.25) !important;
          color: var(--athena-blue) !important;
        }

        .mylearning-topic-page h1 {
          color: var(--foreground) !important;
        }

        .mylearning-topic-page .topic-desc {
          color: var(--muted-foreground) !important;
        }

        /* ── Action cards (Micro-Lesson / Quiz) ── */
        .mylearning-topic-page .action-card-lesson {
          background: rgba(59, 130, 246, 0.05) !important;
          border: 1px solid rgba(59, 130, 246, 0.25) !important;
          border-radius: 12px !important;
          transition: all 0.2s ease !important;
        }
        .mylearning-topic-page .action-card-lesson:hover {
          border-color: rgba(59, 130, 246, 0.55) !important;
        }

        .mylearning-topic-page .action-card-quiz {
          background: rgba(104, 178, 152, 0.05) !important;
          border: 1px solid rgba(104, 178, 152, 0.25) !important;
          border-radius: 12px !important;
          transition: all 0.2s ease !important;
        }
        .mylearning-topic-page .action-card-quiz:hover {
          border-color: rgba(104, 178, 152, 0.55) !important;
        }

        /* ── Content Sections ── */
        .pf-section-panel {
          background: var(--card) !important;
          border: 1px solid var(--border) !important;
          border-radius: 12px !important;
          overflow: hidden !important;
          color: var(--foreground) !important;
        }
        .pf-section-panel:hover {
          border-color: rgba(104,178,152,0.30) !important;
        }

        .pf-section-panel .panel-hdr {
          border-bottom: 1px solid var(--border) !important;
        }

        .pf-section-panel .panel-title-text {
          color: var(--athena-green) !important;
          letter-spacing: 0.12em !important;
        }

        .pf-section-panel .item-text {
          color: var(--foreground) !important;
          opacity: 0.85;
        }

        /* Danger Zones / Mistakes */
        .pf-section-panel .mistake-box {
          background: rgba(239, 68, 68, 0.06) !important;
          border: 1px solid rgba(239, 68, 68, 0.15) !important;
          border-radius: 8px !important;
        }
        .pf-section-panel .mistake-title {
          color: #dc2626 !important;
        }
        .pf-section-panel .mistake-fix {
          color: var(--foreground) !important;
        }
        .pf-section-panel .mistake-why {
          color: var(--muted-foreground) !important;
        }

        /* Custom list counters */
        .pf-list-counter {
          background: rgba(104, 178, 152, 0.10) !important;
          border: 1px solid rgba(104, 178, 152, 0.25) !important;
          color: var(--athena-green) !important;
          border-radius: 4px !important;
        }
      `}} />

      <div className="mx-auto max-w-3xl px-6 py-8 pt-12">

        {/* Back */}
        <Link
          href="/my-learning"
          className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          My Learning
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          <div className="topic-badge inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest mb-3">
            <Zap className="h-2.5 w-2.5" />
            Mission Briefing
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-3">{topic.title}</h1>
          <p className="topic-desc text-muted-foreground leading-relaxed">
            {topic.description}
          </p>
        </motion.div>

        {/* Action cards */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08 }}
          className="grid grid-cols-2 gap-3 mb-8"
        >
          <Link href={`/my-learning/${params.topicId}/micro-lesson`} className="block">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="action-card-lesson group relative h-full p-5 cursor-pointer"
            >
              <Sparkles className="absolute right-4 top-4 h-3.5 w-3.5 text-athena-blue/40 group-hover:text-athena-blue/80 transition-colors" />
              <div className="mb-4 flex h-10 w-10 items-center justify-center bg-athena-blue/10 rounded-lg">
                <Sparkles className="h-5 w-5 text-athena-blue" />
              </div>
              <p className="font-bold text-sm uppercase tracking-wide mb-1 text-athena-blue">Micro-Lesson</p>
              <p className="text-xs text-muted-foreground mb-4">Interactive lesson with whiteboard</p>
              <div className="flex items-center gap-1 text-xs font-semibold text-athena-blue">
                Start <ArrowRight className="h-3 w-3" />
              </div>
            </motion.div>
          </Link>

          {questions.length > 0 ? (
            <Link href={`/my-learning/${params.topicId}/quiz`} className="block">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="action-card-quiz group relative h-full p-5 cursor-pointer"
              >
                <ClipboardList className="absolute right-4 top-4 h-3.5 w-3.5 text-emerald-400/30 group-hover:text-emerald-400/60 transition-colors" />
                <div className="mb-4 flex h-10 w-10 items-center justify-center bg-emerald-500/15 rounded-lg">
                  <ClipboardList className="h-5 w-5 text-emerald-400" />
                </div>
                <p className="font-bold text-sm uppercase tracking-wide mb-1 text-emerald-500">Take Quiz</p>
                <p className="text-xs text-muted-foreground mb-4">{questions.length} questions — timed practice</p>
                <div className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
                  Enter <ArrowRight className="h-3 w-3" />
                </div>
              </motion.div>
            </Link>
          ) : (
            <div className="h-full border-2 border-dashed border-border rounded-xl p-5 flex items-center justify-center bg-muted">
              <p className="text-xs text-muted-foreground text-center">No quiz was generated for this topic — try exploring it again.</p>
            </div>
          )}

        </motion.div>

        {/* Content sections */}
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="space-y-4"
        >
          {/* Learning Objectives */}
          {topic.learningObjectives.length > 0 && (
            <motion.div variants={fadeUp} className="pf-section-panel">
              <div className="panel-hdr flex items-center gap-2 px-5 py-3 bg-muted">
                <div className="flex h-6 w-6 items-center justify-center bg-emerald-500/10 rounded">
                  <Target className="h-3.5 w-3.5 text-emerald-500" />
                </div>
                <h2 className="panel-title-text font-bold text-xs uppercase tracking-widest">Objectives</h2>
                <span className="ml-auto text-xs font-bold text-emerald-500">{topic.learningObjectives.length}</span>
              </div>
              <ul className="p-5 space-y-3">
                {topic.learningObjectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm item-text">
                    <span className="pf-list-counter shrink-0 mt-0.5 flex h-5 w-5 items-center justify-center text-[10px] font-bold">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{obj}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Tips & Tricks */}
          {topic.tipsAndTricks.length > 0 && (
            <motion.div variants={fadeUp} className="pf-section-panel">
              <div className="panel-hdr flex items-center gap-2 px-5 py-3 bg-muted">
                <div className="flex h-6 w-6 items-center justify-center bg-athena-blue/10 rounded">
                  <Lightbulb className="h-3.5 w-3.5 text-athena-blue" />
                </div>
                <h2 className="panel-title-text font-bold text-xs uppercase tracking-widest">Power-Ups</h2>
                <span className="ml-auto text-xs font-bold text-athena-blue">{topic.tipsAndTricks.length}</span>
              </div>
              <ul className="p-5 space-y-3">
                {topic.tipsAndTricks.map((tip, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm item-text">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-athena-blue rounded-full" />
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Common Mistakes */}
          {topic.commonMistakes.length > 0 && (
            <motion.div variants={fadeUp} className="pf-section-panel">
              <div className="panel-hdr flex items-center gap-2 px-5 py-3 bg-muted">
                <div className="flex h-6 w-6 items-center justify-center bg-destructive/10 rounded">
                  <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
                </div>
                <h2 className="panel-title-text font-bold text-xs uppercase tracking-widest">Danger Zones</h2>
                <span className="ml-auto text-xs font-bold text-destructive">{topic.commonMistakes.length}</span>
              </div>
              <div className="p-5 space-y-3">
                {topic.commonMistakes.map((m, i) => (
                  <div key={i} className="mistake-box px-4 py-3 space-y-1.5">
                    <p className="mistake-title text-sm font-semibold">{m.mistake}</p>
                    <p className="mistake-fix text-sm">
                      <span className="font-semibold text-emerald-500">Fix: </span>
                      {m.correction}
                    </p>
                    <p className="mistake-why text-xs italic">{m.why}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>

      </div>
    </div>
  );
}
