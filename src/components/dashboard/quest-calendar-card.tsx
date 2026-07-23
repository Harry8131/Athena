"use client";

import { useQuery } from "@tanstack/react-query";

type CalendarDay = { date: string; status: "completed" | "missed" | "none" | "future" };

export function QuestCalendarCard() {
  const { data } = useQuery<{ calendarDays: CalendarDay[] }>({
    queryKey: ["progress"],
    queryFn: () =>
      fetch("/api/progress").then((r) => {
        if (!r.ok) throw new Error("Failed");
        return r.json();
      }),
    staleTime: 60_000,
  });

  const days = data?.calendarDays ?? [];

  const colorStyle: Record<CalendarDay["status"], React.CSSProperties> = {
    completed: { background: "#10B981" },
    missed: { background: "rgba(239,68,68,0.45)" },
    none: { background: "var(--muted)" },
    future: { background: "rgba(0,0,0,0.04)" },
  };

  return (
    <div className="border bg-card p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Quest Calendar
        </h3>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-sm" style={colorStyle.completed} /> Done
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-sm" style={colorStyle.missed} /> Missed
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-sm" style={colorStyle.none} /> —
          </span>
        </div>
      </div>
      {days.length === 0 ? (
        <p className="text-sm text-muted-foreground">Complete quests to build your calendar.</p>
      ) : (
        <div className="flex flex-wrap gap-1">
          {days.map((d) => (
            <div
              key={d.date}
              title={`${d.date} — ${d.status}`}
              className="h-4 w-4 rounded-sm"
              style={colorStyle[d.status]}
            />
          ))}
        </div>
      )}
    </div>
  );
}
