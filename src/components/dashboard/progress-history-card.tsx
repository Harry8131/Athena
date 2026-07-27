"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";

type StreakDay = {
  day: string;
  completed: boolean;
  isPast: boolean;
};

type CalendarDay = { date: string; status: "completed" | "missed" | "none" | "future" };

export function ProgressHistoryCard({
  streak,
  days,
}: {
  streak: number;
  days: StreakDay[];
}) {
  const [view, setView] = useState<"weekly" | "monthly">("weekly");

  const { data, isError } = useQuery<{ calendarDays: CalendarDay[] }>({
    queryKey: ["progress"],
    queryFn: () =>
      fetch("/api/progress").then((r) => {
        if (!r.ok) throw new Error("Failed");
        return r.json();
      }),
    staleTime: 60_000,
    enabled: view === "monthly", // only fetch if they toggle
  });

  // Bug fix 1: use local date to match DB timezone-aware dates
  const toLocalIso = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const calendarDays = data?.calendarDays ?? [];

  const completedCount = days.filter((d) => d.completed).length;

  const colorStyle: Record<CalendarDay["status"], React.CSSProperties> = {
    completed: { background: "#10B981" },
    missed: { background: "rgba(239,68,68,0.45)" },
    none: { background: "var(--muted)" },
    future: { background: "rgba(0,0,0,0.04)" },
  };

  return (
    <div className="border bg-card p-5">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-foreground" style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>
          History
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("weekly")}
            className={`rounded-md px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all duration-300 bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 text-white ${
              view === "weekly"
                ? "shadow-md opacity-100 ring-2 ring-blue-500 ring-offset-2"
                : "opacity-60 hover:opacity-80"
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => setView("monthly")}
            className={`rounded-md px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all duration-300 bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 text-white ${
              view === "monthly"
                ? "shadow-md opacity-100 ring-2 ring-blue-500 ring-offset-2"
                : "opacity-60 hover:opacity-80"
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
      <div className="min-h-[120px]">
        {view === "weekly" ? (
          <motion.div
            key="weekly"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[11px] font-bold text-muted-foreground">
                {streak > 0 ? `${streak}-day run` : "Start your streak"}
              </span>
              <span className="text-muted-foreground" style={{ fontSize: "12px", fontWeight: 600 }}>
                {completedCount}/{days.length} days
              </span>
            </div>

            {/* Day cells */}
            <div className="flex items-center gap-1.5 quest-streak-circles">
              {days.map((d, i) => {
                const style = d.completed
                  ? { background: "#10B981", color: "#ffffff" }
                  : d.isPast
                    ? { background: "rgba(239,68,68,0.45)", color: "#ffffff" }
                    : { background: "var(--muted)", color: "var(--muted-foreground)" };
                return (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold"
                      style={style}
                      title={`${d.day} — ${d.completed ? "done" : d.isPast ? "missed" : "upcoming"}`}
                    >
                      {d.day}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="monthly"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            <div className="mb-3">
              <span className="text-[11px] font-bold text-muted-foreground">
                Past 30 Days
              </span>
            </div>
            {isError ? (
              <p className="mt-2 text-sm text-muted-foreground min-h-[48px]">Could not load history. Please try again.</p>
            ) : calendarDays.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground min-h-[48px]">Loading history...</p>
            ) : (() => {
              // Use all 30 days returned by backend
              const last30 = calendarDays;
              // Build a proper calendar grid for the date range
              const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
              const dates = last30.map(d => new Date(d.date));
              const minDate = dates[0];
              const maxDate = dates[dates.length - 1];
              // Build a map for quick lookup
              const statusMap: Record<string, CalendarDay["status"]> = {};
              last30.forEach(d => { statusMap[d.date] = d.status; });
              // Start from the Sunday of the week containing the first date
              const startDay = new Date(minDate);
              startDay.setDate(startDay.getDate() - startDay.getDay());
              // End at Saturday of the week containing the last date
              const endDay = new Date(maxDate);
              endDay.setDate(endDay.getDate() + (6 - endDay.getDay()));

              // Build grid cells
              const cells: { date: string | null; status: CalendarDay["status"] | null }[] = [];
              const cursor = new Date(startDay);
              while (cursor <= endDay) {
                // Bug fix: use local date (not UTC) to match DB timezone-aware dates
                const iso = toLocalIso(cursor);
                cells.push({ date: iso, status: statusMap[iso] ?? null });
                cursor.setDate(cursor.getDate() + 1);
              }

              return (
                <div>
                  {/* Weekday headers */}
                  <div className="grid grid-cols-7 mb-1">
                    {DAY_LABELS.map(l => (
                      <div key={l} className="text-center text-[9px] font-bold text-muted-foreground/60 uppercase tracking-wide">{l}</div>
                    ))}
                  </div>
                  {/* Calendar cells */}
                  <div className="grid grid-cols-7 gap-[4px]">
                    {cells.map((cell, i) => {
                      const inRange = cell.date && statusMap[cell.date] !== undefined;
                      const bgStyle = !inRange || cell.status === null
                        ? { background: "transparent" }
                        : colorStyle[cell.status];
                      const dayNum = cell.date ? parseInt(cell.date.slice(8, 10)) : null;
                      return (
                        <div
                          key={i}
                          className="flex items-center justify-center"
                          style={{ height: "32px" }}
                        >
                          {inRange && (
                            <div
                              title={cell.date ? `${cell.date} — ${cell.status ?? "—"}` : ""}
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold"
                              style={{
                                ...bgStyle,
                                color: cell.status === "none" || cell.status === "future"
                                  ? "var(--muted-foreground)"
                                  : "#fff",
                              }}
                            >
                              {dayNum}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </div>
      </AnimatePresence>

      {/* Shared Legend */}
      <div className="mt-4 flex items-center gap-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: "#10B981" }} /> Done
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: "rgba(239,68,68,0.45)" }} /> Missed
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-muted" /> —
        </span>
      </div>
    </div>
  );
}
