"use client";

type StreakDay = {
  day: string;
  completed: boolean;
  isPast: boolean;
};

export function QuestStreak({
  streak,
  days,
}: {
  streak: number;
  days: StreakDay[];
}) {
  const completedCount = days.filter((d) => d.completed).length;

  return (
    <div className="border bg-card p-5">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-foreground" style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>
            Weekly Progress
          </h3>
          {streak > 0 && (
            <span
              className="text-[11px] font-bold text-muted-foreground"
              title={`${streak} consecutive days`}
            >
              {streak}-day run
            </span>
          )}
        </div>
        <span className="text-muted-foreground" style={{ fontSize: "12px", fontWeight: 600 }}>
          {completedCount}/{days.length} days
        </span>
      </div>

      {/* Day cells */}
      <div className="flex items-center gap-1.5">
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

      {/* Legend */}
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
