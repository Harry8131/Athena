"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Button } from "@/components/ui/button";
import { Sparkles, Clock, Search, BookOpen } from "lucide-react";

const SUGGESTED_TOPICS = [
  "Krebs cycle",
  "Enzyme kinetics",
  "Action potential",
  "Amino acid structure",
  "Hardy-Weinberg equilibrium",
  "Osmosis and tonicity",
  "Electrochemistry",
  "Acid-base balance",
  "DNA replication",
  "Neurotransmitters",
];

type TopicSummary = { id: string; title: string; createdAt: string };

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export default function MyLearningPage() {
  const router = useRouter();
  const { data: userData, loading: userLoading } = useCurrentUser();
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const enabled = !userLoading && !!userData;

  const { data, isError } = useQuery<{ topics: TopicSummary[] }>({
    queryKey: ["my-learning-topics"],
    queryFn: () =>
      fetch("/api/my-learning/topics").then((r) => {
        if (!r.ok) throw new Error("Failed to load");
        return r.json();
      }),
    staleTime: 60_000,
    enabled,
  });

  useEffect(() => {
    if (isError) toast.error("Failed to load your topics");
  }, [isError]);

  async function handleSubmit(value: string) {
    const trimmed = value.trim();
    if (!trimmed || isGenerating) return;
    setTopic(trimmed);
    setIsGenerating(true);
    try {
      const res = await fetch("/api/my-learning/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: trimmed }),
      });
      if (!res.ok) throw new Error("Failed to generate");
      const { topicId } = await res.json();
      setTopic("");
      router.push(`/my-learning/${topicId}`);
    } catch {
      toast.error("Failed to generate topic. Please try again.");
      setIsGenerating(false);
      setTopic("");
    }
  }

  const topics = data?.topics ?? [];

  return (
    <div className="mylearning-page flex flex-col lg:flex-row h-auto lg:h-[calc(100vh-3.5rem)] relative overflow-y-auto lg:overflow-hidden">
      <style dangerouslySetInnerHTML={{ __html: `
        .mylearning-page {
          color: var(--foreground) !important;
          background: linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%) !important;
        }


        /* ── Sidebar ── */
        .mylearning-page aside {
          background: #ffffff !important;
          border-right: 1px solid #E5E7EB !important;
        }

        @media (max-width: 1023px) {
          .mylearning-page aside {
            border-right: none !important;
            border-top: 1px solid var(--border) !important;
          }
        }

        .mylearning-page aside .text-muted-foreground {
          color: #2563EB !important;
        }

        .mylearning-page aside nav a > div {
          background: transparent;
          transition: all 0.2s ease;
          border: 1px solid transparent;
        }

        .mylearning-page aside nav a > div:hover {
          background: var(--muted) !important;
          border-color: var(--border) !important;
        }

        .mylearning-page aside nav a p.text-foreground\/80 {
          color: var(--foreground) !important;
        }
        .mylearning-page aside nav a p.text-foreground\/80:hover {
          color: #10B981 !important;
        }

        .mylearning-page aside nav a .text-muted-foreground {
          color: var(--muted-foreground) !important;
        }

        /* ── Main content & Hero ── */
        .mylearning-page main h1 {
          color: var(--foreground) !important;
        }

        .mylearning-page main p.text-muted-foreground {
          color: var(--muted-foreground) !important;
        }

        .mylearning-page .pow-badge {
          background: rgba(16, 185, 129, 0.10) !important;
          color: #10B981 !important;
          border: 1px solid rgba(16, 185, 129, 0.25) !important;
        }

        /* ── Search Input ── */
        .mylearning-page .search-input-wrap input {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          color: var(--foreground) !important;
          border-radius: 16px !important;
          transition: border-color 0.2s ease, box-shadow 0.2s ease !important;
        }
        .mylearning-page .search-input-wrap input:focus {
          border-color: rgba(37, 99, 235, 0.5) !important;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.10) !important;
        }
        .mylearning-page .search-input-wrap input::placeholder {
          color: var(--muted-foreground) !important;
        }

        /* Explore Button */
        .mylearning-page .search-input-wrap button {
          background: linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa) !important;
          color: #ffffff !important;
          border: none !important;
          transition: all 0.2s ease !important;
        }
        .mylearning-page .search-input-wrap button:hover:not(:disabled) {
          transform: translateY(-1px) !important;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.30) !important;
        }

        /* ── Suggested Topics pills ── */
        .mylearning-page .suggested-header {
          color: #10B981 !important;
          letter-spacing: 0.12em !important;
        }

        .mylearning-page .suggested-pill {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          color: var(--foreground) !important;
          border-radius: 9999px !important;
          transition: all 0.2s ease !important;
        }
        .mylearning-page .suggested-pill:hover {
          border-color: rgba(37, 99, 235, 0.35) !important;
          color: #2563EB !important;
          transform: scale(1.03) !important;
        }

        /* ── Generating Banner ── */
        .mylearning-page .gen-banner {
          background: rgba(37, 99, 235, 0.08) !important;
          border: 1px solid rgba(37, 99, 235, 0.25) !important;
          color: #2563EB !important;
          border-radius: 16px !important;
        }
      `}} />

      {/* Left sidebar — previously explored */}
      <aside className="w-full lg:w-64 shrink-0 flex flex-col py-6 px-4 overflow-y-auto order-2 lg:order-1">
        <div className="flex items-center gap-2 mb-5 px-1">
          <BookOpen className="h-5 w-5 text-muted-foreground" />
          <span className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Previously explored
          </span>
        </div>

        {topics.length === 0 ? (
          <p className="text-sm text-muted-foreground px-1">
            Your explored topics will appear here.
          </p>
        ) : (
          <nav className="space-y-1">
            {topics.map((t) => (
              <Link key={t.id} href={`/my-learning/${t.id}`}>
                <div className="group rounded-xl px-3 py-2.5 transition-colors cursor-pointer">
                  <p className="text-sm font-medium leading-snug line-clamp-2 text-foreground/80">
                    {t.title}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                    <Clock className="h-3 w-3" />
                    {timeAgo(t.createdAt)}
                  </p>
                </div>
              </Link>
            ))}
          </nav>
        )}
      </aside>

      {/* Main content */}
      <main className="flex-1 w-full flex flex-col items-center justify-center py-10 lg:py-0 overflow-y-auto order-1 lg:order-2">
        <div className="w-full max-w-xl px-4 sm:px-6">

          {/* Hero */}
          <div className="mb-8 sm:mb-10 text-center">
            <div className="pow-badge inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium mb-4">
              <Sparkles className="h-3.5 w-3.5" />
              Powered by Athena
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight mb-3">
              Deep-dive any MCAT concept
            </h1>
            <p className="text-muted-foreground max-w-sm mx-auto">
              Type any MCAT topic and Athena will build you a personalised
              micro-lesson and quiz in seconds.
            </p>
          </div>

          {/* Search box */}
          <div className="search-input-wrap flex flex-col sm:relative gap-3 sm:gap-0 mb-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <input
                placeholder="e.g. Krebs cycle, Action potential, Acid-base balance…"
                value={topic}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setTopic(e.target.value)
                }
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === "Enter") handleSubmit(topic);
                }}
                disabled={isGenerating}
                className="w-full pl-11 pr-4 sm:pr-32 py-3.5 text-sm shadow-sm focus:outline-none disabled:opacity-50"
              />
            </div>
            <div className="sm:absolute sm:right-2 sm:top-1/2 sm:-translate-y-1/2">
              <Button
                onClick={() => handleSubmit(topic)}
                disabled={isGenerating || !topic.trim()}
                size="sm"
                className="w-full sm:w-auto rounded-xl px-4 py-3.5 sm:py-2 h-auto sm:h-9"
              >
                {isGenerating ? "Generating…" : "Explore"}
              </Button>
            </div>
          </div>

          {/* Generating state */}
          <AnimatePresence>
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="gen-banner mb-6 flex items-center gap-3 px-4 py-3"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="h-4 w-4 text-[#2563EB]" />
                </motion.div>
                <span className="text-sm text-muted-foreground">
                  Athena is preparing your lesson…
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Suggested topics */}
          {!isGenerating && (
            <div>
              <p className="suggested-header text-xs font-medium uppercase tracking-widest mb-3 text-center">
                Suggested topics
              </p>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-2">
                {SUGGESTED_TOPICS.map((t) => (
                  <button
                    key={t}
                    onClick={() => handleSubmit(t)}
                    className="suggested-pill px-2.5 sm:px-3.5 py-2 sm:py-1.5 text-xs sm:text-sm cursor-pointer text-center flex items-center justify-center min-h-[36px] sm:min-h-0 w-full sm:w-auto"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
