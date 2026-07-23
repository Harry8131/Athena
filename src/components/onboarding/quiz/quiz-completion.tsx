"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Target, ArrowRight } from "lucide-react";

export function QuizCompletion({
  skillScore,
  totalQuestions,
  correctCount,
  onContinue,
}: {
  skillScore: number;
  totalQuestions: number;
  correctCount: number;
  onContinue: () => void;
}) {
  const scoreColor =
    skillScore >= 70
      ? "text-[#C5B358]"
      : skillScore >= 40
        ? "text-athena-blue"
        : "text-purple-600";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div
        className="w-full max-w-md mx-auto text-center rounded-[20px] bg-white border border-[#E5E7EB] shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]"
        style={{ padding: "2.25rem" }}
      >
        <div className="flex flex-col items-center space-y-5">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mx-auto"
          >
            <Trophy className="h-14 w-14 text-[#10B981]" />
          </motion.div>

          <h2 className="text-2xl font-bold tracking-tight text-foreground">Quiz Complete!</h2>

          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Your skill score
            </p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className={`text-5xl font-bold tracking-tight ${scoreColor}`}
            >
              {skillScore}
            </motion.p>
          </div>

          <div className="flex items-center justify-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
            <Target className="h-4 w-4 text-emerald-700" />
            <span>
              {correctCount} / {totalQuestions} correct
            </span>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed py-2">
            {skillScore >= 70
              ? "Strong foundation! Let's build a plan to push even higher."
              : skillScore >= 40
                ? "Good start! Your personalized lessons will help fill the gaps."
                : "No worries — we've queued targeted lessons to get you up to speed."}
          </p>

          <button
            onClick={onContinue}
            className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl py-3 sm:py-4 text-sm sm:text-base font-bold text-white transition-all bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 shadow-[0_4px_12px_rgba(37,99,235,0.15)] hover:shadow-[0_4px_20px_rgba(37,99,235,0.25)] cursor-pointer"
          >
            {/* Shimmer effect */}
            <span
              className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-white/20 transition-transform duration-700 group-hover:translate-x-full"
              aria-hidden="true"
            />
            <span>Set your study schedule</span>
            <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
