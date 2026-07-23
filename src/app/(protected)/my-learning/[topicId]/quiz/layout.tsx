"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

import { useMyLearningTopic } from "@/hooks/use-my-learning-topic";
import { QuizLayoutProvider } from "@/components/learning/quiz/quiz-layout-provider";
import type { Problem } from "@/components/quiz/types";

type CustomQuestion = {
  id: string;
  orderIndex: number;
  difficulty: string;
  questionText: string;
  options: string[];
  correctOption: number;
  explanation: string;
  solutionSteps: { step: number; instruction: string; math: string }[];
  hint: string;
  timeRecommendationSeconds: number;
};

function questionsToProblems(questions: CustomQuestion[]): Problem[] {
  return questions.map((q) => ({
    id: q.id,
    orderIndex: q.orderIndex,
    difficulty: q.difficulty,
    questionText: q.questionText,
    options: q.options,
    correctOption: q.correctOption,
    explanation: q.explanation,
    solutionSteps: q.solutionSteps,
    hint: q.hint,
    timeRecommendationSeconds: q.timeRecommendationSeconds,
  }));
}

export default function MyLearningQuizLayout({ children }: { children: React.ReactNode }) {
  const params = useParams<{ topicId: string }>();
  const router = useRouter();

  const { data, isLoading, isError } = useMyLearningTopic(params.topicId);

  useEffect(() => {
    if (isError) {
      toast.error("Failed to load quiz");
      router.push(`/my-learning/${params.topicId}`);
    }
  }, [isError, router, params.topicId]);

  if (isLoading || !data) {
    return (
      <div className="fixed inset-0 flex flex-col bg-background">
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes shimmer {
            0% { background-position: -600px 0; }
            100% { background-position: 600px 0; }
          }
          .sk {
            background: linear-gradient(90deg, rgba(0,0,0,0.04) 25%, rgba(0,0,0,0.08) 50%, rgba(0,0,0,0.04) 75%);
            background-size: 600px 100%;
            animation: shimmer 1.6s infinite linear;
            border-radius: 0.75rem;
          }
        `}} />

        {/* Toolbar skeleton */}
        <div style={{ height: 56, borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 1.5rem", flexShrink: 0 }}>
          <div className="sk" style={{ width: 110, height: 32, borderRadius: 10 }} />
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div className="sk" style={{ width: 80, height: 32, borderRadius: 10 }} />
            <div className="sk" style={{ width: 32, height: 32, borderRadius: "50%" }} />
            <div className="sk" style={{ width: 32, height: 32, borderRadius: "50%" }} />
          </div>
        </div>

        {/* Progress bar skeleton */}
        <div style={{ height: 10, padding: "0 1.5rem", display: "flex", gap: 4, alignItems: "center", flexShrink: 0, marginTop: 8 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="sk" style={{ flex: 1, height: 6, borderRadius: 4 }} />
          ))}
        </div>

        {/* Two cards */}
        <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", padding: "1.5rem 2rem", gap: "1.75rem", overflow: "hidden" }}>
          {/* Question panel skeleton */}
          <div style={{ flex: 1, maxWidth: 540, background: "var(--card)", border: "1px solid var(--border)", borderRadius: "1.75rem", padding: "2.25rem", display: "flex", flexDirection: "column", gap: 16, height: "min(480px, calc(100vh - 175px))" }}>
            <div className="sk" style={{ width: 90, height: 18, borderRadius: 6 }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
              <div className="sk" style={{ width: "95%", height: 14 }} />
              <div className="sk" style={{ width: "88%", height: 14 }} />
              <div className="sk" style={{ width: "72%", height: 14 }} />
            </div>
            <div className="sk" style={{ width: "60%", height: 36, borderRadius: 8, marginTop: 8 }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
              <div className="sk" style={{ width: "92%", height: 14 }} />
              <div className="sk" style={{ width: "80%", height: 14 }} />
              <div className="sk" style={{ width: "65%", height: 14 }} />
            </div>
          </div>

          {/* Answer panel skeleton */}
          <div style={{ flex: 1, maxWidth: 540, background: "var(--card)", border: "1px solid var(--border)", borderRadius: "1.75rem", padding: "2.25rem", display: "flex", flexDirection: "column", gap: 16, height: "min(480px, calc(100vh - 175px))" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div className="sk" style={{ width: 40, height: 40, borderRadius: "50%" }} />
              <div className="sk" style={{ width: 120, height: 30, borderRadius: 10 }} />
            </div>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="sk" style={{ width: "100%", height: 50, borderRadius: 14 }} />
            ))}
          </div>
        </div>

        {/* Bottom bar skeleton */}
        <div style={{ height: 56, borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 2rem", flexShrink: 0 }}>
          <div className="sk" style={{ width: 80, height: 34, borderRadius: 10 }} />
          <div className="sk" style={{ width: 120, height: 16, borderRadius: 6 }} />
          <div className="sk" style={{ width: 80, height: 34, borderRadius: 10 }} />
        </div>
      </div>
    );
  }

  const { topic, questions } = data;
  const problems = questionsToProblems(questions);
  const topicId = params.topicId;

  return (
    <QuizLayoutProvider
      problems={problems}
      topicName={topic.title}
      subtopicName={topic.title}
      basePath={`/my-learning/${topicId}`}
      practiceProblemsUrl={`/api/my-learning/topics/${topicId}/practice-problems`}
      onSaveResults={async ({ score, totalQuestions, timeElapsedSeconds, answers, events }) => {
        const res = await fetch("/api/my-learning/quiz/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topicId,
            score,
            totalQuestions,
            timeElapsedSeconds,
            answers: answers.map((a) => ({
              questionId: a.problemId,
              selectedOption: a.selectedOption,
              isCorrect: a.isCorrect,
              responseTimeMs: a.responseTimeMs,
              wrongCount: a.wrongCount,
              hintUsed: a.hintUsed,
              tutorUsed: a.tutorUsed,
              practiceCompleted: a.practiceCompleted,
            })),
            events,
          }),
        });
        if (!res.ok) throw new Error("Failed to save results");
      }}
    >
      {children}
    </QuizLayoutProvider>
  );
}
