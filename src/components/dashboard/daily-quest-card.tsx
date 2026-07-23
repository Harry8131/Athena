"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { GraduationCap, Sparkles, CheckCircle2 } from "lucide-react";
import { useTodaysQuest } from "@/hooks/use-daily-quest";

export function DailyQuestCard({ showEmptyScoreContext }: { showEmptyScoreContext?: boolean }) {
  const { data, isLoading } = useTodaysQuest();

  if (isLoading) {
    return (
      <div className="h-32 animate-pulse rounded-2xl border border-border bg-muted" />
    );
  }

  const quest = data?.quest;

  // Quest still loading/generating (auto-generated on GET)
  if (!quest) {
    return (
      <div className="relative border-2 border-muted-foreground/20 bg-gradient-to-b from-muted/50 to-transparent px-6 py-8 text-center rounded-lg">
        <GraduationCap className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
        <p className="text-lg font-semibold text-muted-foreground">
          Preparing your practice...
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Your adaptive daily practice is being generated
        </p>
      </div>
    );
  }

  // Quest completed
  if (quest.status === "completed") {
    const accuracy = quest.totalQuestions > 0
      ? Math.round((quest.correctCount / quest.totalQuestions) * 100)
      : 0;

    return (
      <div className="group relative overflow-hidden p-[3px] border border-green-500/20 transition-shadow duration-300 hover:shadow-[0_0_12px_0_rgba(34,197,94,0.15)]">
        {/* Rotating conic gradient — hidden by default, visible on hover */}
        <div
          className="pointer-events-none absolute inset-0 animate-[border-rotate_4s_linear_infinite] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "conic-gradient(from 0deg, rgba(34,197,94,0.06), rgba(34,197,94,0.3), rgba(74,222,128,0.55), rgba(34,197,94,0.3), rgba(34,197,94,0.06), rgba(34,197,94,0.04), rgba(34,197,94,0.04), rgba(34,197,94,0.04), rgba(34,197,94,0.06))",
          }}
        />
        {/* Inner content */}
        <div className="relative bg-card px-6 py-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-green-500" />
            <div>
              <p className="font-semibold">Practice Complete!</p>
              <p className="text-sm text-muted-foreground">
                {quest.correctCount}/{quest.totalQuestions} correct ({accuracy}%)
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Quest ready (pending) or in progress
  const answered = data?.problems?.filter(
    (p: { isCorrect: boolean | null }) => p.isCorrect !== null
  ).length ?? 0;
  const progress = Math.round((answered / quest.totalQuestions) * 100);

  return (
    <Link href="/quest">
      <motion.div
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="relative border-2 border-athena-blue/30 bg-gradient-to-b from-athena-blue/5 to-transparent px-6 py-8 cursor-pointer text-center rounded-lg flex flex-col justify-center min-h-[220px]"
      >
        <Sparkles className="absolute right-4 top-4 h-4 w-4 text-athena-blue/30" />
        <GraduationCap className="mx-auto mb-3 h-8 w-8 text-primary" />
        <p className="text-xl font-semibold">Daily Practice</p>
        
        {showEmptyScoreContext && answered === 0 && (
          <p className="mt-2 text-sm font-medium text-foreground max-w-[80%] mx-auto leading-relaxed">
            Complete your first daily practice to unlock your MCAT score prediction.
          </p>
        )}

        <p className="mt-3 text-sm text-muted-foreground">
          {answered > 0
            ? `${answered}/${quest.totalQuestions} answered · ${progress}% done`
            : `${quest.totalQuestions} adaptive questions tailored to you`}
        </p>
        {answered > 0 && (
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
        <p className="mt-4 text-sm font-bold text-primary">
          {answered > 0 ? "Continue practice →" : "Begin practice →"}
        </p>
      </motion.div>
    </Link>
  );
}
