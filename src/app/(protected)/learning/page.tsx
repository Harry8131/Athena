"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { Clock, Target } from "lucide-react";
import { getTopicIcon } from "@/lib/topic-icons";

type Topic = {
  id: string;
  slug: string;
  name: string;
  overview: string;
  estimatedTotalMinutes: number;
  mcatRelevance: { percentageOfTest: number };
  subtopics: { id: string }[];
  subject: string;
};

const SUBJECTS = [
  { key: "cp", label: "C/P" },
  { key: "cars", label: "CARS" },
  { key: "bb", label: "B/B" },
  { key: "ps", label: "P/S" },
] as const;

export default function LearningPage() {
  const [activeSubject, setActiveSubject] = useState<string>("cp");

  const {
    data,
    isLoading: loading,
    isError,
  } = useQuery<{ topics: Topic[] }>({
    queryKey: ["learning"],
    queryFn: () =>
      fetch("/api/learning").then((r) => {
        if (!r.ok) throw new Error("Failed to load");
        return r.json();
      }),
    staleTime: 10 * 60_000,
  });

  useEffect(() => {
    if (isError) toast.error("Failed to load learning data");
  }, [isError]);

  const topics = data?.topics ?? [];
  // Topics whose `subject` doesn't match any known tab (e.g. left on the DB
  // column's default) would otherwise be silently unreachable — surfaced
  // here under a catch-all tab that only appears when such topics exist.
  const knownSubjectKeys = new Set(SUBJECTS.map((s) => s.key as string));
  const otherTopics = topics.filter((t) => !knownSubjectKeys.has(t.subject));
  const filteredTopics =
    activeSubject === "other"
      ? otherTopics
      : topics.filter((t) => t.subject === activeSubject);

  return (
    <div
      className="relative min-h-[calc(100vh-3.5rem)]"
      style={{ background: "linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%)" }}
    >
      <div className="relative z-10 mx-auto max-w-4xl px-4 py-6 sm:p-6">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-1">MCAT Prep</p>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Learning Hub</h1>
        </div>

        {/* Subject tabs */}
        <div className="mb-6 grid grid-cols-4 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
          {SUBJECTS.map((s) => (
            <button
              key={s.key}
              onClick={() => setActiveSubject(s.key)}
              className="cursor-pointer rounded-full py-2 px-1 sm:px-5 text-[10px] sm:text-xs md:text-sm font-bold tracking-widest transition-all hover:scale-105 text-center truncate"
              style={
                activeSubject === s.key
                  ? {
                      background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)",
                      color: "#ffffff",
                    }
                  : {
                      background: "var(--muted)",
                      color: "var(--muted-foreground)",
                      border: "1px solid var(--border)",
                    }
              }
            >
              {s.label}
            </button>
          ))}
          {otherTopics.length > 0 && (
            <button
              key="other"
              onClick={() => setActiveSubject("other")}
              className="cursor-pointer rounded-full py-2 px-1 sm:px-5 text-[10px] sm:text-xs md:text-sm font-bold tracking-widest transition-all hover:scale-105 text-center truncate"
              style={
                activeSubject === "other"
                  ? {
                      background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)",
                      color: "#ffffff",
                    }
                  : {
                      background: "var(--muted)",
                      color: "var(--muted-foreground)",
                      border: "1px solid var(--border)",
                    }
              }
            >
              OTHER
            </button>
          )}
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-36 rounded-2xl border border-border bg-muted animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Topic cards */}
        {!loading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filteredTopics.map((topic) => {
              const Icon = getTopicIcon(topic.slug);
              return (
                <Link key={topic.id} href={`/learning/${topic.slug}`}>
                  <div className="group p-5 rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(37,99,235,0.10),0_2px_8px_rgba(15,23,42,0.06)] hover:border-blue-200/70 cursor-pointer">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                        <Icon className="h-5 w-5 text-[#10B981]" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-foreground">{topic.name}</h2>
                        <p className="text-xs text-muted-foreground">
                          {topic.subtopics.length} subtopic{topic.subtopics.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs line-clamp-2 mb-3 text-muted-foreground">
                      {topic.overview}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {topic.estimatedTotalMinutes} min
                      </span>
                      <span className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        {topic.mcatRelevance.percentageOfTest}% of MCAT
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {!loading && filteredTopics.length === 0 && (
          <p className="text-sm text-center py-8 text-muted-foreground">
            No topics available yet for this subject.
          </p>
        )}
      </div>
    </div>
  );
}
