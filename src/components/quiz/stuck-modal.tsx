"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

type StuckModalProps = {
  onComplete: () => void;
  onDismiss?: () => void;
  title?: string;
  description?: string;
  continueLabel?: string;
  autoProgress?: boolean;
  duration?: number;
};

export function StuckModal({
  onComplete,
  onDismiss,
  title = "Looks like you're stuck",
  description = "Athena will walk you through this",
  continueLabel = "Continue",
  autoProgress = false,
  duration = 2800,
}: StuckModalProps) {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const dismiss = onDismiss ?? onComplete;

  useEffect(() => {
    if (!autoProgress) return;
    const timer = setTimeout(() => onCompleteRef.current(), duration);
    return () => clearTimeout(timer);
  }, [autoProgress, duration]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[60] flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.45)" }}
      onClick={dismiss}
    >
      <motion.div
        initial={{ scale: 0.88, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 8 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        className="relative mx-4 w-full max-w-xs overflow-hidden rounded-2xl border border-border bg-card shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-8 py-10 text-center">
          {/* Icon */}
          <div className="mb-5 flex justify-center">
            <div
              className="relative flex h-16 w-16 items-center justify-center rounded-full"
              style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.30)" }}
            >
              <motion.span
                className="absolute inset-0 rounded-full"
                style={{ background: "rgba(16,185,129,0.20)" }}
                animate={{ scale: [1, 1.25, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              />
              <Sparkles className="relative h-7 w-7" style={{ color: "#10B981" }} />
            </div>
          </div>

          <h2 className="mb-2 text-base font-semibold tracking-tight text-foreground">{title}</h2>
          <p className="mb-6 text-sm text-muted-foreground">{description}</p>

          {!autoProgress && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={dismiss}
                className="rounded-xl border border-border bg-muted px-4 py-2 text-sm font-semibold text-muted-foreground transition-all hover:scale-105"
              >
                Not now
              </button>
              <button
                onClick={onComplete}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-white transition-all hover:scale-105"
                style={{ background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)" }}
              >
                {continueLabel}
              </button>
            </div>
          )}
        </div>

        {/* Auto-progress bar */}
        {autoProgress && (
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-muted">
            <motion.div
              className="h-full"
              style={{ background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)" }}
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: duration / 1000, ease: "linear" }}
            />
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
