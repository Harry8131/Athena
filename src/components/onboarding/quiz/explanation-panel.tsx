"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle, Lightbulb } from "lucide-react";

type AnswerState =
  | { type: "unanswered" }
  | { type: "correct"; correctOption: number }
  | { type: "wrong"; selectedOption: number; correctOption: number; explanation: string };

export function ExplanationPanel({
  answerState,
  options,
}: {
  answerState: AnswerState;
  options?: string[];
}) {
  return (
    <div className="flex flex-col gap-3 mt-3">
      <AnimatePresence mode="wait">
        {answerState.type === "unanswered" && (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-8 text-center"
            style={{ color: "rgba(100,116,139,0.7)" }}
          >
            <Lightbulb className="mb-2 h-6 w-6 opacity-25" />
            <p className="text-xs">Select an answer to see the explanation.</p>
          </motion.div>
        )}

        {answerState.type === "correct" && (
          <motion.div
            key="correct"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-3"
          >
            {/* Result badge */}
            <div
              className="flex items-center gap-2.5 rounded-xl p-3.5"
              style={{
                background: "linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)",
                border: "1px solid rgba(16,185,129,0.25)",
              }}
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{ background: "rgba(16,185,129,0.15)" }}
              >
                <CheckCircle2 className="h-4 w-4" style={{ color: "#10B981" }} />
              </span>
              <div>
                <p className="text-sm font-semibold" style={{ color: "#065F46" }}>
                  Correct!
                </p>
                <p className="text-xs" style={{ color: "#6B7280" }}>
                  Great job — you got this one right.
                </p>
              </div>
            </div>

            {/* Correct answer */}
            {options && (
              <div
                className="rounded-xl p-3.5"
                style={{
                  background: "#F8FAFC",
                  border: "1px solid #E5E7EB",
                }}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#9CA3AF" }}>
                  Correct answer
                </p>
                <p className="text-sm font-medium" style={{ color: "#111827" }}>
                  {String.fromCharCode(65 + answerState.correctOption)}.{" "}
                  {options[answerState.correctOption]}
                </p>
              </div>
            )}
          </motion.div>
        )}

        {answerState.type === "wrong" && (
          <motion.div
            key="wrong"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-3"
          >
            {/* Result badge */}
            <div
              className="flex items-center gap-2.5 rounded-xl p-3.5"
              style={{
                background: "linear-gradient(135deg, #FFF5F5 0%, #FEE2E2 100%)",
                border: "1px solid rgba(239,68,68,0.25)",
              }}
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                style={{ background: "rgba(239,68,68,0.12)" }}
              >
                <XCircle className="h-4 w-4" style={{ color: "#EF4444" }} />
              </span>
              <div>
                <p className="text-sm font-semibold" style={{ color: "#991B1B" }}>
                  Incorrect
                </p>
                {options && (
                  <p className="text-xs" style={{ color: "#6B7280" }}>
                    You selected{" "}
                    <span className="font-medium" style={{ color: "#374151" }}>
                      {String.fromCharCode(65 + answerState.selectedOption)}.{" "}
                      {options[answerState.selectedOption]}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {/* Correct answer */}
            {options && (
              <div
                className="rounded-xl p-3.5"
                style={{
                  background: "linear-gradient(135deg, #F0FDF4 0%, #ECFDF5 100%)",
                  border: "1px solid rgba(16,185,129,0.2)",
                }}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#10B981" }}>
                  Correct answer
                </p>
                <p className="text-sm font-medium" style={{ color: "#065F46" }}>
                  {String.fromCharCode(65 + answerState.correctOption)}.{" "}
                  {options[answerState.correctOption]}
                </p>
              </div>
            )}

            {/* Explanation */}
            <div
              className="rounded-xl p-3.5"
              style={{
                background: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)",
                border: "1px solid rgba(37,99,235,0.18)",
              }}
            >
              <div className="flex items-center gap-1.5 mb-2">
                <Lightbulb className="h-3.5 w-3.5" style={{ color: "#2563EB" }} />
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#2563EB" }}>
                  Why?
                </p>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "#374151" }}>
                {answerState.explanation}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
