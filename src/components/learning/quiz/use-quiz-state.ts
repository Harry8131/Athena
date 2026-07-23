"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import type { Problem, QuizPhase, QuestionPhase, QuestionStatus } from "@/components/quiz/types";

// Generate a stable localStorage key by hashing all problem IDs.
// Using only problems[0].id was collision-prone when different quizzes shared the same first problem.
function getStorageKey(problems: Problem[]): string | null {
  if (!problems.length) return null;
  const combined = problems.map((p) => p.id).join(",");
  let h = 0;
  for (let i = 0; i < combined.length; i++) {
    h = (Math.imul(31, h) + combined.charCodeAt(i)) | 0;
  }
  return `quiz_progress_${(h >>> 0).toString(36)}`;
}

// Load persisted quiz progress from localStorage
function loadPersistedState(key: string | null): {
  answers: Map<string, number>;
  questionPhases: Map<string, QuestionPhase>;
  wrongCounts: Map<string, number>;
  markedIds: Set<string>;
} {
  const empty = {
    answers: new Map<string, number>(),
    questionPhases: new Map<string, QuestionPhase>(),
    wrongCounts: new Map<string, number>(),
    markedIds: new Set<string>(),
  };
  if (!key || typeof window === "undefined") return empty;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      answers: new Map<string, number>(parsed.answers ?? []),
      questionPhases: new Map<string, QuestionPhase>(parsed.questionPhases ?? []),
      wrongCounts: new Map<string, number>(parsed.wrongCounts ?? []),
      markedIds: new Set<string>(parsed.markedIds ?? []),
    };
  } catch {
    return empty;
  }
}

export function useQuizState(problems: Problem[]) {
  const storageKey = getStorageKey(problems);
  const persisted = useRef(loadPersistedState(storageKey));

  const [answers, setAnswers] = useState<Map<string, number>>(persisted.current.answers);
  const [markedIds, setMarkedIds] = useState<Set<string>>(persisted.current.markedIds);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<QuizPhase>("active");
  const [wrongCounts, setWrongCounts] = useState<Map<string, number>>(persisted.current.wrongCounts);
  const [questionPhases, setQuestionPhases] = useState<Map<string, QuestionPhase>>(persisted.current.questionPhases);

  // Per-question timing: records Date.now() when each question is first displayed
  const questionStartTimesRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    const problem = problems[currentIndex];
    if (problem && !questionStartTimesRef.current.has(problem.id)) {
      questionStartTimesRef.current.set(problem.id, Date.now());
    }
  }, [currentIndex, problems]);

  // Persist progress to localStorage whenever state changes
  useEffect(() => {
    if (!storageKey || typeof window === "undefined") return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        answers: Array.from(answers.entries()),
        questionPhases: Array.from(questionPhases.entries()),
        wrongCounts: Array.from(wrongCounts.entries()),
        markedIds: Array.from(markedIds),
      }));
    } catch {
      // silently ignore storage errors
    }
  }, [storageKey, answers, questionPhases, wrongCounts, markedIds]);

  const getQuestionElapsedMs = useCallback((problemId: string): number => {
    const start = questionStartTimesRef.current.get(problemId);
    if (!start) return 0;
    return Date.now() - start;
  }, []);

  const selectAnswer = useCallback(
    (problemId: string, optionIndex: number) => {
      if (phase === "submitted") return;
      const problem = problems.find((p) => p.id === problemId);
      const isCorrect = problem && optionIndex === problem.correctOption;
      setAnswers((prev) => {
        const next = new Map(prev);
        next.set(problemId, optionIndex);
        return next;
      });
      if (isCorrect) {
        setMarkedIds((prev) => {
          if (!prev.has(problemId)) return prev;
          const next = new Set(prev);
          next.delete(problemId);
          return next;
        });
      }
    },
    [phase, problems]
  );

  const toggleMark = useCallback(
    (problemId: string) => {
      if (phase === "submitted") return;
      setMarkedIds((prev) => {
        const next = new Set(prev);
        if (next.has(problemId)) next.delete(problemId);
        else next.add(problemId);
        return next;
      });
    },
    [phase]
  );

  const goTo = useCallback(
    (index: number) => {
      if (index >= 0 && index < problems.length) setCurrentIndex(index);
    },
    [problems.length]
  );

  const goNext = useCallback(() => {
    setCurrentIndex((i) => Math.min(i + 1, problems.length - 1));
  }, [problems.length]);

  const goBack = useCallback(() => {
    setCurrentIndex((i) => Math.max(i - 1, 0));
  }, []);

  const submit = useCallback(() => {
    setPhase("submitted");
  }, []);

  const onWrongAnswer = useCallback((id: string) => {
    // Read count inside the functional updater to get the latest value, avoiding stale closure.
    // setWrongCounts updater runs first so newCount is set before setQuestionPhases updater runs.
    let newCount = 1;
    setWrongCounts((prev) => {
      newCount = (prev.get(id) ?? 0) + 1;
      return new Map(prev).set(id, newCount);
    });
    setQuestionPhases((prev) => new Map(prev).set(id, newCount === 1 ? "hint" : "tutor"));
  }, []);

  const enterPractice = useCallback((id: string) => {
    setQuestionPhases(prev => new Map(prev).set(id, "practice"));
  }, []);

  const clearQuestionPhase = useCallback((id: string) => {
    setQuestionPhases((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const completePractice = useCallback(() => {
    setCurrentIndex(i => Math.min(i + 1, problems.length - 1));
  }, [problems.length]);

  const getWrongCount = useCallback((id: string) => wrongCounts.get(id) ?? 0, [wrongCounts]);
  const getQuestionPhase = useCallback((id: string): QuestionPhase => questionPhases.get(id) ?? "question", [questionPhases]);

  const restart = useCallback(() => {
    // Clear persisted progress on restart
    if (storageKey && typeof window !== "undefined") {
      try { localStorage.removeItem(storageKey); } catch { /* ignore */ }
    }
    setAnswers(new Map());
    setMarkedIds(new Set());
    setCurrentIndex(0);
    setPhase("active");
    setWrongCounts(new Map());
    setQuestionPhases(new Map());
    questionStartTimesRef.current = new Map();
  }, [storageKey]);

  const getQuestionStatus = useCallback(
    (index: number): QuestionStatus => {
      const p = problems[index];
      if (!p) return "unanswered";
      // Correct answer always wins → green
      if (answers.get(p.id) === p.correctOption) return "answered";
      // Marked but not yet correct → blue
      if (markedIds.has(p.id)) return "marked";
      // Any answer given but wrong → still unanswered (not locked)
      return "unanswered";
    },
    [problems, answers, markedIds]
  );

  const score = useMemo(() => {
    if (phase !== "submitted") return 0;
    let correct = 0;
    for (const p of problems) {
      if (answers.get(p.id) === p.correctOption) correct++;
    }
    return correct;
  }, [phase, problems, answers]);

  const activeMarkedIds = useMemo(() => {
    const active = new Set<string>();
    markedIds.forEach((id) => {
      const p = problems.find((prob) => prob.id === id);
      if (p && answers.get(id) !== p.correctOption) {
        active.add(id);
      }
    });
    return active;
  }, [markedIds, answers, problems]);

  const unansweredCount = useMemo(() => {
    // Count questions that have no correct answer yet AND are NOT marked for review
    return problems.filter((p) => {
      const hasCorrect = answers.get(p.id) === p.correctOption;
      const isMarked = activeMarkedIds.has(p.id);
      return !hasCorrect && !isMarked;
    }).length;
  }, [problems, answers, activeMarkedIds]);

  return {
    answers,
    markedIds: activeMarkedIds,
    currentIndex,
    phase,
    score,
    unansweredCount,
    wrongCounts,
    selectAnswer,
    toggleMark,
    goTo,
    goNext,
    goBack,
    submit,
    restart,
    getQuestionStatus,
    onWrongAnswer,
    enterPractice,
    completePractice,
    clearQuestionPhase,
    getWrongCount,
    getQuestionPhase,
    getQuestionElapsedMs,
  };
}
