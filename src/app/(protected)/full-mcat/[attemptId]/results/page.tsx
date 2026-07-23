"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import { motion } from "framer-motion";
import { Trophy, ArrowLeft, TrendingUp, Target, Clock, Calendar } from "lucide-react";
import { MCAT_SECTIONS, SECTION_ORDER } from "@/lib/mcat-sections";

function ScoreRing({ score, max = 132, min = 118, color }: { score: number; max?: number; min?: number; color: string }) {
  const pct = ((score - min) / (max - min)) * 100;
  const r = 36;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;

  return (
    <svg width="96" height="96" className="-rotate-90">
      <circle cx="48" cy="48" r={r} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="8" />
      <circle
        cx="48" cy="48" r={r} fill="none"
        stroke="currentColor" strokeWidth="8"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        className={color}
        style={{ transition: "stroke-dasharray 1.2s ease" }}
      />
    </svg>
  );
}

const glassCard = {
  background: "#ffffff",
  border: "1px solid #E5E7EB",
  boxShadow: "0 2px 12px rgba(15,23,42,0.06), 0 1px 3px rgba(15,23,42,0.04)",
};

export default function McatResultsPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["mcat-results", attemptId],
    queryFn: () => fetch(`/api/full-mcat/${attemptId}`).then((r) => r.json()),
    staleTime: 300_000,
  });

  if (isLoading || !data) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%)" }}
      >
        <Spinner size="md" />
      </div>
    );
  }

  const a = data.attempt;
  const answers = data.answers ?? [];

  const sectionData = SECTION_ORDER.map((s) => {
    const config = MCAT_SECTIONS[s];
    const secAnswers = answers.filter((ans: any) => ans.section === s);
    const correct = secAnswers.filter((ans: any) => ans.is_correct).length;
    const total = secAnswers.length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { key: s, config, score: a[`${s}_score`] ?? 118, correct, total, accuracy };
  });

  const totalScore = a.total_score ?? sectionData.reduce((sum, s) => sum + s.score, 0);
  const percentile = totalScore >= 520 ? "Top 10%" : totalScore >= 510 ? "Top 25%" : totalScore >= 500 ? "Top 50%" : "Below 50%";
  const scoreColor = totalScore >= 510 ? "#10B981" : totalScore >= 490 ? "#2563EB" : "#dc2626";

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  return (
    <div
      className="min-h-screen text-foreground"
      style={{ background: "linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%)" }}
    >
      <div className="max-w-2xl mx-auto px-4 py-8 sm:px-6 sm:py-12">

          {/* Back */}
          <button
            onClick={() => router.push("/full-mcat")}
            className="flex items-center gap-2 text-sm mb-6 sm:mb-10 transition-all hover:gap-3 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft size={14} /> Back to Full MCAT
          </button>

          {/* Hero Score Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-6 sm:mb-8 rounded-2xl py-8 px-4 sm:py-10 sm:px-6"
            style={glassCard}
          >
            {/* Trophy icon */}
            <div className="mb-5 sm:mb-6 flex justify-center">
              <div
                className="relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl"
                style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)" }}
              >
                <motion.span
                  className="absolute inset-0 rounded-2xl"
                  style={{ background: "rgba(16,185,129,0.10)" }}
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                />
                <Trophy className="w-7 h-7 sm:w-9 sm:h-9 text-[#10B981] relative" />
              </div>
            </div>

            <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-widest mb-3 sm:mb-4 text-muted-foreground">
              MCAT Practice Test Complete
            </p>

            {/* Big score */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 15 }}
              className="text-6xl sm:text-8xl font-black mb-1"
              style={{ color: scoreColor, textShadow: `0 0 40px ${scoreColor}40` }}
            >
              {totalScore}
            </motion.div>

            <p className="text-sm sm:text-base font-semibold mb-1 text-muted-foreground">
              out of 528
            </p>

            {/* Percentile badge */}
            <div className="flex justify-center mb-5">
              <span
                className="text-xs sm:text-sm font-bold px-4 py-1 rounded-full"
                style={{
                  background: totalScore >= 510 ? "rgba(16,185,129,0.12)" : totalScore >= 490 ? "rgba(37,99,235,0.12)" : "rgba(239,68,68,0.10)",
                  border: `1px solid ${scoreColor}50`,
                  color: scoreColor,
                }}
              >
                {percentile}
              </span>
            </div>

            {/* Meta row */}
            <div className="flex items-center justify-center gap-6">
              {a.completed_at && (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar size={13} />
                  <span className="text-xs">
                    {new Date(a.completed_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                </div>
              )}
              {a.total_time_seconds > 0 && (
                <div className="flex items-center gap-1.5 text-[#10B981]">
                  <Clock size={13} />
                  <span className="text-xs font-medium">
                    {formatDuration(a.total_time_seconds)}
                  </span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Section scores */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {sectionData.map(({ key, config, score, correct, total, accuracy }, i) => (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                className="p-5 rounded-xl"
                style={glassCard}
              >
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div>
                    <p className={`text-xs font-bold uppercase tracking-wider ${config.color}`}>{config.short}</p>
                    <p className="text-xs mt-0.5 text-muted-foreground">{config.label}</p>
                  </div>
                  <div className="relative shrink-0">
                    <ScoreRing score={score} color={config.color} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className={`text-lg font-black ${config.color}`}>{score}</span>
                    </div>
                  </div>
                </div>
                <div className="flex justify-between text-xs mb-2 text-muted-foreground">
                  <span>{correct}/{total} correct</span>
                  <span className={accuracy >= 70 ? "text-[#10B981]" : accuracy >= 50 ? "text-[#2563EB]" : "text-red-500"} style={{ fontWeight: 600 }}>
                    {accuracy}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden bg-muted">
                  <motion.div
                    className={`h-full rounded-full bg-current ${config.color}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${accuracy}%` }}
                    transition={{ delay: 0.3 + i * 0.08, duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Score breakdown bar */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="rounded-xl p-5 mb-5"
            style={glassCard}
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={15} className="text-[#2563EB]" />
              <h2 className="text-sm font-semibold text-foreground">Score Breakdown</h2>
            </div>
            <div className="flex h-10 rounded-xl overflow-hidden gap-1">
              {sectionData.map(({ key, config, score }) => (
                <div
                  key={key}
                  className="flex-1 flex flex-col items-center justify-center rounded-lg border border-border bg-muted"
                >
                  <span className={`text-sm font-black ${config.color}`}>{score}</span>
                </div>
              ))}
            </div>
            <div className="flex mt-2">
              {sectionData.map(({ key, config }) => (
                <div key={key} className="flex-1 text-center">
                  <span className={`text-xs font-medium ${config.color}`}>{config.short}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* What to Focus On */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="rounded-xl p-5 mb-8"
            style={glassCard}
          >
            <div className="flex items-center gap-2 mb-4">
              <Target size={15} className="text-[#2563EB]" />
              <h2 className="text-sm font-semibold text-foreground">What to Focus On</h2>
            </div>
            <div className="space-y-1">
              {sectionData
                .sort((a, b) => a.accuracy - b.accuracy)
                .map(({ key, config, accuracy, score }) => (
                  <div
                    key={key}
                    className="flex items-center justify-between py-2.5 px-3 rounded-lg border-b border-border"
                  >
                    <span className={`text-xs sm:text-sm font-medium ${config.color} truncate pr-2`}>
                      {config.short} <span className="hidden sm:inline">— {config.label}</span>
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-foreground font-bold text-sm">{score}</span>
                      <span
                        className="text-xs px-2.5 py-0.5 rounded-full font-medium"
                        style={
                          accuracy < 60
                            ? { background: "rgba(239,68,68,0.10)", color: "#dc2626" }
                            : accuracy < 75
                            ? { background: "rgba(37,99,235,0.10)", color: "#2563EB" }
                            : { background: "rgba(16,185,129,0.10)", color: "#10B981" }
                        }
                      >
                        {accuracy < 60 ? "Needs work" : accuracy < 75 ? "Good" : "Strong"}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </motion.div>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <button
              onClick={() => router.push("/dashboard")}
              className="w-full sm:flex-1 py-3 rounded-xl border border-border bg-muted text-sm font-medium text-foreground transition-all hover:scale-[1.02]"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => router.push("/mentor")}
              className="w-full sm:flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.02]"
              style={{ background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)" }}
            >
              Discuss with Mentor →
            </button>
          </motion.div>

      </div>
    </div>
  );
}
