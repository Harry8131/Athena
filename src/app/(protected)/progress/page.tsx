"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

type CalendarDay = { date: string; status: "completed" | "missed" | "none" | "future" };
type TopicMastery = { name: string; slug: string; attempted: boolean; accuracy: number; avgLevel: number; totalAttempts: number };

type ProgressData = {
  currentScores: {
    composite: number | null;
    cp: number | null;
    cars: number | null;
    bb: number | null;
    ps: number | null;
    startComposite: number | null;
    targetScore: number | null;
  };
  compositeHistory: { date: string; composite: number; cp: number; cars: number; bb: number; ps: number }[];
  calendarDays: CalendarDay[];
  overallStats: {
    questsCompleted: number;
    totalQuestQuestions: number;
    totalCorrect: number;
    accuracy: number;
    streak: number;
  };
  topicMastery: TopicMastery[];
};

function CalendarHeatmap({ days }: { days: CalendarDay[] }) {
  const colorMap = {
    completed: "cal-completed",
    missed: "cal-missed",
    none: "cal-none",
    future: "cal-future",
  };

  return (
    <div className="flex flex-wrap gap-1">
      {days.map((d) => (
        <div
          key={d.date}
          title={`${d.date} — ${d.status}`}
          className={`h-4 w-4 rounded-sm ${colorMap[d.status]}`}
        />
      ))}
    </div>
  );
}

function SectionScoreBar({ label, score, max = 132, min = 118 }: { label: string; score: number | null; max?: number; min?: number }) {
  const pct = score ? Math.round(((score - min) / (max - min)) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="progress-label text-xs font-medium">{label}</span>
        <span className="progress-score text-sm font-bold">{score ?? "—"}</span>
      </div>
      <div className="progress-track h-2 w-full">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: "#10B981" }} />
      </div>
    </div>
  );
}

export default function ProgressPage() {
  const { data, isLoading, isError } = useQuery<ProgressData>({
    queryKey: ["progress", "90"],
    queryFn: () => fetch("/api/progress?days=90").then((r) => { if (!r.ok) throw new Error("Failed"); return r.json(); }),
    staleTime: 60_000,
  });

  useEffect(() => { if (isError) toast.error("Failed to load progress"); }, [isError]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-6 py-10 space-y-5">
          <div className="h-8 w-40 rounded-xl animate-pulse bg-muted" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 rounded-2xl border border-border bg-muted animate-pulse" />)}
          </div>
          <div className="h-56 rounded-2xl border border-border bg-muted animate-pulse" />
          <div className="h-40 rounded-2xl border border-border bg-muted animate-pulse" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[1,2].map(i => <div key={i} className="h-32 rounded-2xl border border-border bg-muted animate-pulse" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { currentScores, compositeHistory, calendarDays, overallStats, topicMastery } = data;

  const improvement = currentScores.composite && currentScores.startComposite
    ? currentScores.composite - currentScores.startComposite
    : null;

  const attemptedTopics = topicMastery.filter((t) => t.attempted);

  return (
    <div className="progress-page relative min-h-screen">
      <style dangerouslySetInnerHTML={{ __html: `
        .progress-page {
          background: linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%) !important;
        }

        /* Header */
        .progress-page .pg-label {
          color: #10B981 !important;
          letter-spacing: 0.12em !important;
        }
        .progress-page h1 {
          color: var(--foreground) !important;
        }
        .progress-page .pg-subtitle {
          color: var(--muted-foreground) !important;
        }

        /* Panel */
        .pg-panel {
          background: #ffffff !important;
          border: 1px solid #E5E7EB !important;
          border-radius: 12px !important;
          color: var(--foreground) !important;
          box-shadow: 0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04) !important;
        }

        /* Panel headings */
        .pg-panel .pg-panel-heading {
          color: #10B981 !important;
        }

        /* Score card */
        .pg-panel .score-main {
          color: var(--foreground) !important;
        }
        .pg-panel .score-denom {
          color: var(--muted-foreground) !important;
        }
        .pg-panel .score-target {
          color: var(--muted-foreground) !important;
        }

        /* Section score bars */
        .pg-panel .progress-label {
          color: var(--muted-foreground) !important;
        }
        .pg-panel .progress-score {
          color: var(--foreground) !important;
        }
        .pg-panel .progress-track {
          background: var(--muted) !important;
          border-radius: 999px !important;
          overflow: hidden !important;
        }

        /* Chart area */
        .pg-panel .pg-empty-text {
          color: var(--muted-foreground) !important;
        }

        /* Calendar legend */
        .pg-panel .cal-legend-text {
          color: var(--muted-foreground) !important;
        }
        .cal-completed { background: #10B981 !important; }
        .cal-missed    { background: rgba(239,68,68,0.45) !important; }
        .cal-none      { background: var(--muted) !important; }
        .cal-future    { background: rgba(0,0,0,0.04) !important; }

        /* Stat mini-cards */
        .pg-stat-card {
          background: var(--muted) !important;
          border: 1px solid var(--border) !important;
          border-radius: 10px !important;
        }
        .pg-stat-card .stat-value {
          color: var(--foreground) !important;
        }
        .pg-stat-card .stat-label {
          color: var(--muted-foreground) !important;
        }

        /* Topic mastery bars */
        .pg-panel .topic-name {
          color: var(--foreground) !important;
        }
        .pg-panel .topic-pct {
          color: var(--muted-foreground) !important;
        }
      `}} />

      <div className="relative z-10 p-6 pt-8">
        <motion.div className="mx-auto max-w-5xl" variants={stagger} initial="hidden" animate="show">

          {/* Header */}
          <motion.div variants={fadeUp} className="mb-6">
            <p className="pg-label text-xs font-semibold uppercase tracking-widest">Progress</p>
            <h1 className="text-2xl font-bold tracking-tight mt-0.5">MCAT Progress</h1>
            <p className="pg-subtitle text-sm mt-1">MCAT · 472–528 composite scale</p>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            {/* Left column */}
            <div className="space-y-5 lg:col-span-3">

              {/* MCAT Score Card */}
              <motion.div variants={fadeUp} className="pg-panel p-5">
                <div className="mb-4 flex items-end justify-between">
                  <div>
                    <p className="pg-panel-heading text-xs font-semibold uppercase tracking-widest mb-1">Current Score</p>
                    <p className="score-main text-4xl font-bold tracking-tight">
                      {currentScores.composite ?? "—"}
                      <span className="score-denom ml-2 text-lg font-normal">/ 528</span>
                    </p>
                  </div>
                  <div className="text-right">
                    {improvement !== null && (
                      <span className={`text-sm font-semibold ${improvement >= 0 ? "text-[#10B981]" : "text-red-400"}`}>
                        {improvement >= 0 ? "+" : ""}{improvement} from start
                      </span>
                    )}
                    {currentScores.targetScore && (
                      <p className="score-target text-xs mt-0.5">Target: {currentScores.targetScore}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <SectionScoreBar label="C/P" score={currentScores.cp} />
                  <SectionScoreBar label="CARS" score={currentScores.cars} />
                  <SectionScoreBar label="B/B" score={currentScores.bb} />
                  <SectionScoreBar label="P/S" score={currentScores.ps} />
                </div>
              </motion.div>

              {/* Score History Chart */}
              <motion.div variants={fadeUp} className="pg-panel p-5">
                <p className="pg-panel-heading mb-4 text-xs font-semibold uppercase tracking-widest">Score History</p>
                {compositeHistory.length > 1 ? (
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={compositeHistory} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.08)" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                        tickFormatter={(v) => v.slice(5)}
                        axisLine={{ stroke: "var(--border)" }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[472, 528]}
                        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                        axisLine={{ stroke: "var(--border)" }}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          color: "var(--foreground)",
                          fontSize: 12,
                        }}
                        itemStyle={{ color: "#10B981" }}
                        labelStyle={{ color: "var(--muted-foreground)" }}
                        formatter={(v: number | undefined) => [v ?? "", "Composite"]}
                        labelFormatter={(l) => `Date: ${l}`}
                      />
                      <Line
                        type="monotone"
                        dataKey="composite"
                        stroke="#10B981"
                        strokeWidth={2}
                        dot={{ r: 3, fill: "#10B981", strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: "#2563EB" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="pg-empty-text text-sm">Complete more quests to see your score trend.</p>
                )}
              </motion.div>

              {/* Quest Calendar */}
              <motion.div variants={fadeUp} className="pg-panel p-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="pg-panel-heading text-xs font-semibold uppercase tracking-widest">Quest Calendar</p>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="cal-legend-text flex items-center gap-1">
                      <span className="inline-block h-3 w-3 rounded-sm cal-completed" /> Done
                    </span>
                    <span className="cal-legend-text flex items-center gap-1">
                      <span className="inline-block h-3 w-3 rounded-sm cal-missed" /> Missed
                    </span>
                    <span className="cal-legend-text flex items-center gap-1">
                      <span className="inline-block h-3 w-3 rounded-sm cal-none" /> —
                    </span>
                  </div>
                </div>
                <CalendarHeatmap days={calendarDays} />
              </motion.div>

            </div>

            {/* Right column */}
            <div className="space-y-5 lg:col-span-2">

              {/* Overall Stats */}
              <motion.div variants={fadeUp} className="pg-panel p-5">
                <p className="pg-panel-heading mb-4 text-xs font-semibold uppercase tracking-widest">Overall Stats</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Quests Done", value: overallStats.questsCompleted },
                    { label: "Days Active", value: overallStats.streak },
                    { label: "Questions", value: overallStats.totalQuestQuestions },
                    { label: "Accuracy", value: `${overallStats.accuracy}%` },
                  ].map((stat) => (
                    <div key={stat.label} className="pg-stat-card p-3 text-center">
                      <p className="stat-value text-xl font-bold">{stat.value}</p>
                      <p className="stat-label text-xs mt-0.5">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Topic Mastery */}
              <motion.div variants={fadeUp} className="pg-panel p-5">
                <p className="pg-panel-heading mb-4 text-xs font-semibold uppercase tracking-widest">
                  Topic Mastery
                </p>
                {attemptedTopics.length === 0 ? (
                  <p className="pg-empty-text text-sm">Complete quests to see topic mastery.</p>
                ) : (
                  <div className="space-y-3">
                    {attemptedTopics.map((t) => (
                      <div key={t.slug}>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="topic-name text-xs font-medium truncate max-w-[140px]">{t.name}</span>
                          <span className="topic-pct text-xs">{t.accuracy}%</span>
                        </div>
                        <div className="progress-track h-1.5 w-full">
                          <div
                            className={`h-full rounded-full transition-all ${t.accuracy >= 70 ? "bg-[#10B981]" : t.accuracy >= 50 ? "bg-[#2563EB]" : "bg-red-400"}`}
                            style={{ width: `${t.accuracy}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>

            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
