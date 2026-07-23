"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { TopicSidebar } from "@/components/learning/topic-sidebar";
import { TopicHeader } from "@/components/learning/topic-header";
import { SubtopicCard } from "@/components/learning/subtopic-card";

type Subtopic = {
  id: string;
  slug: string;
  name: string;
  difficulty: string;
  estimatedMinutes: number;
  description: string;
};

type Topic = {
  id: string;
  slug: string;
  name: string;
  subject: string;
  overview: string;
  estimatedTotalMinutes: number;
  mcatRelevance: { percentageOfTest: number; description: string };
  difficultyDistribution: { easy: number; medium: number; hard: number };
  subtopics: Subtopic[];
};

export default function TopicPage() {
  const params = useParams<{ topicSlug: string }>();

  const { data, isLoading: loading, isError } = useQuery<{ topics: Topic[] }>({
    queryKey: ["learning"],
    queryFn: () => fetch("/api/learning").then((r) => { if (!r.ok) throw new Error("Failed to load"); return r.json(); }),
    staleTime: 10 * 60_000,
  });

  useEffect(() => { if (isError) toast.error("Failed to load learning data"); }, [isError]);

  const topics = data?.topics ?? [];

  const activeTopic = topics.find((t) => t.slug === params.topicSlug) ?? topics[0];

  return (
    <div
      className="relative min-h-[calc(100vh-3.5rem)]"
      style={{ background: "linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%)" }}
    >
      <div className="relative z-10 mx-auto max-w-5xl p-6">
        {loading && (
          <>
            <div className="mb-6 h-8 w-48 rounded animate-pulse bg-muted" />
            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-56 md:shrink-0 space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-10 rounded-xl animate-pulse bg-muted" />
                ))}
              </div>
              <div className="flex-1 space-y-4">
                <div className="h-24 rounded-2xl animate-pulse bg-muted" />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-28 rounded-2xl animate-pulse bg-muted" />
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {!loading && activeTopic && (
          <>
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] mb-1 text-muted-foreground">
                MCAT Prep
              </p>
              <h1 className="text-2xl font-bold text-foreground">Learning Hub</h1>
            </div>
            <div className="flex flex-col md:flex-row gap-6">
              <TopicSidebar topics={topics} activeSlug={activeTopic.slug} />
              <div className="flex-1 min-w-0 space-y-5">
                <TopicHeader topic={activeTopic} />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {activeTopic.subtopics.map((st) => (
                    <SubtopicCard key={st.id} subtopic={st} topicSlug={activeTopic.slug} />
                  ))}
                </div>
                {activeTopic.subtopics.length === 0 && (
                  <p className="text-sm text-center py-8 text-muted-foreground">
                    No subtopics available for this topic yet.
                  </p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
