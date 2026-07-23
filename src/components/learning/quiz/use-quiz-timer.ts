"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { Problem, QuizPhase } from "@/components/quiz/types";

export function useQuizTimer(problems: Problem[], phase: QuizPhase) {
  const totalSeconds = problems.reduce(
    (sum, p) => sum + (p.timeRecommendationSeconds || 60),
    0
  );
  
  const [elapsed, setElapsed] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [paused, setPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (phase === "submitted" || paused) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setElapsed((e) => e + 1);
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [phase, paused]);

  const toggleHidden = useCallback(() => setHidden((h) => !h), []);
  const pause = useCallback(() => setPaused(true), []);
  const resume = useCallback(() => setPaused(false), []);

  const remaining = Math.max(0, totalSeconds - elapsed);

  const formatTime = (seconds: number) => {
    const h = Math.floor(Math.abs(seconds) / 3600);
    const m = Math.floor((Math.abs(seconds) % 3600) / 60);
    const s = Math.abs(seconds) % 60;
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return {
    remaining,
    elapsed,
    totalSeconds,
    hidden,
    paused,
    toggleHidden,
    pause,
    resume,
    displayTime: formatTime(remaining),
    isLow: remaining <= 60,
  };
}
