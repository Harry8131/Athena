"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import katex from "katex";
import "katex/dist/katex.min.css";
import {
  ChevronLeft,
  Clock,
  Target,
  Lightbulb,
  AlertTriangle,
  Sparkles,
  ClipboardList,
  ArrowRight,
  BookOpen,
  BookText,
  FlaskConical,
} from "lucide-react";

type ConceptualOverview = {
  definition: string;
  realWorldExample: string;
  mcatContext: string;
  visualDescription: string;
};

type KeyFormula = { latex: string; description: string };
type CommonMistake = { mistake: string; correction: string; why: string };
type SolutionStep = { step: number; instruction: string; math: string };

type Subtopic = {
  id: string;
  slug: string;
  name: string;
  description: string;
  difficulty: string;
  estimatedMinutes: number;
  learningObjectives: string[];
  keyFormulas: KeyFormula[];
  commonMistakes: CommonMistake[];
  tipsAndTricks: string[];
  conceptualOverview: ConceptualOverview;
};

type Problem = {
  id: string;
  orderIndex: number;
  difficulty: string;
  questionText: string;
  options: string[];
  correctOption: number;
  explanation: string;
  solutionSteps: SolutionStep[];
  hint: string;
  timeRecommendationSeconds: number;
};

type PageData = {
  topic: { slug: string; name: string };
  subtopic: Subtopic;
  problems: Problem[];
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function SubtopicPage() {
  const params = useParams<{ topicSlug: string; subtopicSlug: string }>();
  const router = useRouter();

  const { data, isLoading, isError } = useQuery<PageData>({
    queryKey: ["learning", params.topicSlug, params.subtopicSlug],
    queryFn: () =>
      fetch(`/api/learning/${params.topicSlug}/${params.subtopicSlug}`).then(
        (r) => {
          if (!r.ok) throw new Error("Failed to load");
          return r.json();
        }
      ),
    staleTime: 600_000,
  });

  useEffect(() => {
    if (isError) toast.error("Failed to load subtopic");
  }, [isError]);

  if (isLoading) {
    return (
      <div
        className="relative min-h-[calc(100vh-3.5rem)]"
        style={{ background: "linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%)" }}
      >
        <div className="relative z-10 mx-auto max-w-3xl space-y-4 p-6">
          <div className="h-5 w-28 bg-muted rounded animate-pulse" />
          <div className="h-9 w-72 bg-muted rounded animate-pulse" />
          <div className="h-24 bg-muted rounded animate-pulse" />
          <div className="h-40 bg-muted rounded animate-pulse" />
          <div className="h-40 bg-muted rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { topic, subtopic, problems } = data;

  return (
    <div
      className="relative min-h-[calc(100vh-3.5rem)]"
      style={{ background: "linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%)" }}
    >
      <div className="relative z-10 mx-auto max-w-5xl px-6 py-8">

      {/* Back */}
      <Link
        href={`/learning/${params.topicSlug}`}
        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest transition-colors mb-6 text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        {topic.name}
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-8"
      >
        <div
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full mb-3"
          style={{ background: "rgba(16,185,129,0.10)", border: "1px solid rgba(16,185,129,0.30)", color: "#10B981" }}
        >
          <BookOpen className="h-2.5 w-2.5" />
          Study Topic
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-3">{subtopic.name}</h1>
        <p className="leading-relaxed mb-2 text-muted-foreground">
          {subtopic.description}
        </p>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          {subtopic.estimatedMinutes} min
        </div>
      </motion.div>

      {/* Action cards */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.08 }}
        className="grid gap-3 mb-10 grid-cols-2"
      >
        <Link href={`/learning/${params.topicSlug}/${subtopic.slug}/micro-lesson`} className="block">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group relative h-full p-5 rounded-2xl cursor-pointer border border-[#2563EB]/30 bg-[#2563EB]/5 transition-all"
          >
            <Sparkles className="absolute right-4 top-4 h-3.5 w-3.5 text-[#2563EB]/40 group-hover:text-[#2563EB]/80 transition-colors" />
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB]/10">
              <Sparkles className="h-5 w-5 text-[#2563EB]" />
            </div>
            <p className="font-bold text-sm uppercase tracking-wide text-foreground mb-1">Micro-Lesson</p>
            <p className="text-xs mb-4 text-muted-foreground">Interactive lesson with whiteboard</p>
            <div className="flex items-center gap-1 text-xs font-bold text-[#2563EB]">
              Start <ArrowRight className="h-3 w-3" />
            </div>
          </motion.div>
        </Link>

        {problems.length > 0 ? (
          <button onClick={() => router.push(`/learning/${params.topicSlug}/${params.subtopicSlug}/quiz`)} className="block text-left w-full">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group relative h-full p-5 rounded-2xl cursor-pointer border border-[#10B981]/30 bg-[#10B981]/5 transition-all"
            >
              <ClipboardList className="absolute right-4 top-4 h-3.5 w-3.5 text-[#10B981]/40 group-hover:text-[#10B981]/80 transition-colors" />
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#10B981]/10">
                <ClipboardList className="h-5 w-5 text-[#10B981]" />
              </div>
              <p className="font-bold text-sm uppercase tracking-wide text-foreground mb-1">Take Quiz</p>
              <p className="text-xs mb-4 text-muted-foreground">{problems.length} questions — MCAT practice</p>
              <div className="flex items-center gap-1 text-xs font-bold text-[#10B981]">
                Enter <ArrowRight className="h-3 w-3" />
              </div>
            </motion.div>
          </button>
        ) : (
          <div className="h-full p-5 rounded-2xl flex items-center justify-center border border-dashed border-border">
            <p className="text-xs text-center text-muted-foreground">Quiz loading…</p>
          </div>
        )}
      </motion.div>

      {/* Content sections + Objectives sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-start">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="space-y-3 lg:col-span-2 lg:order-1"
        >
          {/* Conceptual Overview */}
          <motion.div variants={fadeUp} className="rounded-2xl overflow-hidden border border-[#E5E7EB] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-2 px-5 py-3 border-b border-border" style={{ background: "rgba(59,130,246,0.06)" }}>
              <div className="flex h-6 w-6 items-center justify-center rounded-lg" style={{ background: "rgba(59,130,246,0.15)" }}>
                <BookText className="h-3.5 w-3.5 text-[#2563EB]" />
              </div>
              <h2 className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Conceptual Overview</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-widest mb-1.5 text-muted-foreground">Definition</h4>
                <p className="text-sm text-foreground/80">{subtopic.conceptualOverview.definition}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-widest mb-1.5 text-muted-foreground">Real-World Example</h4>
                <p className="text-sm text-foreground/80">{subtopic.conceptualOverview.realWorldExample}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-widest mb-1.5 text-muted-foreground">On the MCAT</h4>
                <p className="text-sm text-foreground/80">{subtopic.conceptualOverview.mcatContext}</p>
              </div>
            </div>
          </motion.div>

          {/* Key Formulas */}
          {subtopic.keyFormulas.length > 0 && (
            <motion.div variants={fadeUp} className="rounded-2xl overflow-hidden border border-[#E5E7EB] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
              <div className="flex items-center gap-2 px-5 py-3 border-b border-border" style={{ background: "rgba(16,185,129,0.06)" }}>
                <div className="flex h-6 w-6 items-center justify-center rounded-lg" style={{ background: "rgba(16,185,129,0.15)" }}>
                  <FlaskConical className="h-3.5 w-3.5 text-[#10B981]" />
                </div>
                <h2 className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Key Formulas</h2>
                <span className="ml-auto text-xs font-bold text-[#10B981]">{subtopic.keyFormulas.length}</span>
              </div>
              <div className="p-5 space-y-3">
                {subtopic.keyFormulas.map((f, i) => (
                  <div key={i} className="px-4 py-3 rounded-xl" style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.20)" }}>
                    <div
                      className="text-sm overflow-x-auto text-[#10B981]"
                      dangerouslySetInnerHTML={{
                        __html: katex.renderToString(f.latex, { throwOnError: false, displayMode: true }),
                      }}
                    />
                    <p className="mt-1 text-xs text-muted-foreground">{f.description}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Tips & Tricks */}
          {subtopic.tipsAndTricks.length > 0 && (
            <motion.div variants={fadeUp} className="rounded-2xl overflow-hidden border border-[#E5E7EB] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
              <div className="flex items-center gap-2 px-5 py-3 border-b border-border" style={{ background: "rgba(59,130,246,0.06)" }}>
                <div className="flex h-6 w-6 items-center justify-center rounded-lg" style={{ background: "rgba(59,130,246,0.15)" }}>
                  <Lightbulb className="h-3.5 w-3.5 text-[#2563EB]" />
                </div>
                <h2 className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Power-Ups</h2>
                <span className="ml-auto text-xs font-bold text-[#2563EB]">{subtopic.tipsAndTricks.length}</span>
              </div>
              <ul className="p-5 space-y-3">
                {subtopic.tipsAndTricks.map((tip, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-foreground/80">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                    {tip}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Common Mistakes */}
          {subtopic.commonMistakes.length > 0 && (
            <motion.div variants={fadeUp} className="rounded-2xl overflow-hidden border border-red-500/25 bg-card">
              <div className="flex items-center gap-2 px-5 py-3" style={{ borderBottom: "1px solid rgba(239,68,68,0.15)", background: "rgba(239,68,68,0.06)" }}>
                <div className="flex h-6 w-6 items-center justify-center rounded-lg" style={{ background: "rgba(239,68,68,0.15)" }}>
                  <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
                </div>
                <h2 className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Danger Zones</h2>
                <span className="ml-auto text-xs font-bold text-red-500">{subtopic.commonMistakes.length}</span>
              </div>
              <div className="p-5 space-y-3">
                {subtopic.commonMistakes.map((m, i) => (
                  <div key={i} className="px-4 py-3 rounded-xl space-y-1.5" style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
                    <p className="text-sm font-semibold text-red-500">{m.mistake}</p>
                    <p className="text-sm text-foreground/80">
                      <span className="font-bold text-[#10B981]">Fix: </span>
                      {m.correction}
                    </p>
                    <p className="text-xs italic text-muted-foreground">{m.why}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Objectives — right sidebar */}
        {subtopic.learningObjectives.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="rounded-2xl overflow-hidden border border-[#E5E7EB] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-1 lg:order-2 lg:sticky lg:top-6"
          >
            <div className="flex items-center gap-2 px-5 py-3 border-b border-border" style={{ background: "rgba(16,185,129,0.06)" }}>
              <div className="flex h-6 w-6 items-center justify-center rounded-lg" style={{ background: "rgba(16,185,129,0.15)" }}>
                <Target className="h-3.5 w-3.5 text-[#10B981]" />
              </div>
              <h2 className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Objectives</h2>
              <span className="ml-auto text-xs font-bold text-[#10B981]">{subtopic.learningObjectives.length}</span>
            </div>
            <ul className="p-5 space-y-3">
              {subtopic.learningObjectives.map((obj, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-foreground/80">
                  <span className="shrink-0 mt-0.5 flex h-5 w-5 items-center justify-center rounded-lg text-[10px] font-bold text-[#10B981]" style={{ background: "rgba(16,185,129,0.12)" }}>
                    {i + 1}
                  </span>
                  {obj}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>
      </div>
    </div>
  );
}
