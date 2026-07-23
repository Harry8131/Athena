"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { BookOpen, Clock, ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";

type QueueItem = {
  id: string;
  lessonId: string;
  status: "pending" | "in_progress" | "completed";
  progressPct: number;
  addedDuring: "onboarding" | "practice";
  createdAt: string;
  lessonTitle: string | null;
  estimatedDuration: number | null;
};

export default function QueuePage() {
  const router = useRouter();
  const { data: userData, loading: userLoading } = useCurrentUser();

  const enabled = !userLoading && !!userData && userData.user.onboardingCompleted;

  const { data, isLoading, isError } = useQuery<{ queue: QueueItem[] }>({
    queryKey: ["learning-queue"],
    queryFn: () =>
      fetch("/api/learning-queue").then((r) => {
        if (!r.ok) throw new Error("Failed to load");
        return r.json();
      }),
    staleTime: 10 * 60_000,
    enabled,
  });

  useEffect(() => {
    if (userLoading || !userData) return;
    if (!userData.user.onboardingCompleted) router.replace("/onboarding");
  }, [userData, userLoading, router]);

  useEffect(() => {
    if (isError) toast.error("Failed to load learning queue");
  }, [isError]);

  const queue = data?.queue ?? [];
  const pending = queue.filter((q) => q.status !== "completed");
  const completed = queue.filter((q) => q.status === "completed");

  return (
    <div
      className="relative min-h-[calc(100vh-3.5rem)]"
      style={{ background: "linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%)" }}
    >
      <div className="relative z-10">
        <div className="relative z-20 mx-auto max-w-3xl p-6">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] mb-1 text-muted-foreground">
              Study
            </p>
            <h1 className="text-2xl font-bold text-foreground">Learning Queue</h1>
            <p className="text-sm mt-1 text-muted-foreground">
              Lessons added from your quiz sessions
            </p>
          </div>

          {isLoading || userLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 rounded-2xl border border-border bg-muted animate-pulse" />
              ))}
            </div>
          ) : queue.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] p-12 text-center">
              <BookOpen className="mx-auto mb-3 opacity-40 text-[#2563EB]" size={36} />
              <p className="text-foreground font-medium">Queue is empty</p>
              <p className="text-sm mt-1 text-muted-foreground">
                Complete quizzes in the Learning section — missed questions add lessons here.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {pending.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest mb-3 text-[#2563EB]">
                    To Study ({pending.length})
                  </p>
                  <div className="space-y-2">
                    {pending.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => router.push(`/queue/${item.lessonId}`)}
                        className="w-full text-left rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] p-4 transition-all hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(37,99,235,0.10),0_2px_8px_rgba(15,23,42,0.06)] hover:border-blue-200/70"
                      >
                        <div className="flex items-center gap-4">
                          <div className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(37,99,235,0.10)", border: "1px solid rgba(37,99,235,0.25)" }}>
                            {item.status === "in_progress" ? (
                              <Circle size={16} className="text-[#2563EB]" />
                            ) : (
                              <BookOpen size={16} className="text-[#2563EB]" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {item.lessonTitle ?? "Lesson"}
                            </p>
                            <div className="flex items-center gap-3 mt-0.5">
                              {item.estimatedDuration && (
                                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Clock size={11} />
                                  {item.estimatedDuration}m
                                </span>
                              )}
                              <span className={`text-xs capitalize px-2 py-0.5 rounded-full ${item.status === "in_progress" ? "text-[#2563EB]" : "text-muted-foreground"}`} style={{
                                background: item.status === "in_progress" ? "rgba(37,99,235,0.10)" : "var(--muted)",
                              }}>
                                {item.status === "in_progress" ? "In Progress" : "Not Started"}
                              </span>
                            </div>
                            {item.status === "in_progress" && item.progressPct > 0 && (
                              <div className="mt-2 h-1 rounded-full overflow-hidden bg-muted">
                                <div className="h-full rounded-full transition-all" style={{ width: `${item.progressPct}%`, background: "#2563EB" }} />
                              </div>
                            )}
                          </div>
                          <ArrowRight size={16} className="text-muted-foreground" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {completed.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest mb-3 text-muted-foreground">
                    Completed ({completed.length})
                  </p>
                  <div className="space-y-2">
                    {completed.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => router.push(`/queue/${item.lessonId}`)}
                        className="w-full text-left rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] p-4 opacity-60 transition-all hover:opacity-80"
                      >
                        <div className="flex items-center gap-4">
                          <div className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center bg-muted">
                            <CheckCircle2 size={16} className="text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {item.lessonTitle ?? "Lesson"}
                            </p>
                            {item.estimatedDuration && (
                              <span className="flex items-center gap-1 text-xs mt-0.5 text-muted-foreground">
                                <Clock size={11} />
                                {item.estimatedDuration}m
                              </span>
                            )}
                          </div>
                          <CheckCircle2 size={16} className="text-muted-foreground" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}