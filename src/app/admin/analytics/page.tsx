"use client";

import { useQuery } from "@tanstack/react-query";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, Legend,
} from "recharts";

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-lg p-3 text-sm shadow-[0_4px_16px_rgba(15,23,42,0.10)]">
      <p className="text-muted-foreground mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
}

export default function AdminAnalytics() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: () => fetch("/api/admin/analytics").then((r) => r.json()),
    staleTime: 60_000,
  });

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 space-y-4">
        <div className="h-8 w-48 bg-muted rounded-lg animate-pulse" />
        {[...Array(3)].map((_, i) => <div key={i} className="h-64 bg-muted rounded-xl animate-pulse" />)}
      </div>
    );
  }

  const dailyActivity = data?.dailyActivity ?? [];
  const weakTopics = data?.weakTopics ?? [];

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">Last 30 days platform activity</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
          <p className="text-muted-foreground text-xs uppercase tracking-wider">Overall Accuracy</p>
          <p className="text-foreground text-4xl font-bold mt-1">{data?.overallAccuracy ?? 0}%</p>
          <p className="text-muted-foreground text-xs mt-1">{(data?.totalAnswers ?? 0).toLocaleString()} total answers (30d)</p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
          <p className="text-muted-foreground text-xs uppercase tracking-wider">Avg Completion Rate</p>
          <p className="text-foreground text-4xl font-bold mt-1">
            {(() => {
              const totalActive = dailyActivity.reduce((s: number, d: any) => s + d.active, 0);
              const totalCompleted = dailyActivity.reduce((s: number, d: any) => s + d.completed, 0);
              return totalActive > 0 ? Math.round((totalCompleted / totalActive) * 100) : 0;
            })()}%
          </p>
          <p className="text-muted-foreground text-xs mt-1">quests started → completed</p>
        </div>
      </div>

      {/* Daily Active Users Chart */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-6 mb-6 shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
        <h2 className="text-foreground font-semibold mb-4 text-sm sm:text-base">Daily Quest Activity (30 days)</h2>
        {dailyActivity.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-12">No activity data yet</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={dailyActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" />
              <XAxis
                dataKey="date"
                tick={{ fill: "rgba(100,116,139,0.8)", fontSize: 11 }}
                tickFormatter={(v) => v.slice(5)}
              />
              <YAxis tick={{ fill: "rgba(100,116,139,0.8)", fontSize: 11 }} width={40} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "rgba(100,116,139,0.8)", fontSize: 12 }} />
              <Line type="monotone" dataKey="active" name="Started" stroke="#10B981" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="completed" name="Completed" stroke="#2563EB" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Completion Rate Chart */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-6 mb-6 shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
        <h2 className="text-foreground font-semibold mb-4 text-sm sm:text-base">Daily Completion Rate %</h2>
        {dailyActivity.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-12">No activity data yet</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dailyActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" />
              <XAxis
                dataKey="date"
                tick={{ fill: "rgba(100,116,139,0.8)", fontSize: 11 }}
                tickFormatter={(v) => v.slice(5)}
              />
              <YAxis domain={[0, 100]} tick={{ fill: "rgba(100,116,139,0.8)", fontSize: 11 }} width={40} />
              <Tooltip content={<CustomTooltip />} formatter={(v: any) => `${v}%`} />
              <Bar dataKey="completionRate" name="Completion %" fill="#2563EB" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Weak Topics */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
        <h2 className="text-foreground font-semibold mb-4 text-sm sm:text-base">Weakest Topics (lowest accuracy)</h2>
        {weakTopics.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-8">Not enough data yet (min 3 attempts per topic)</p>
        ) : (
          <div className="space-y-3">
            {weakTopics.map((t: any) => (
              <div key={t.name}>
                <div className="flex flex-col sm:flex-row sm:justify-between text-sm mb-1 gap-1 sm:gap-0">
                  <span className="text-foreground/80">{t.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-muted-foreground text-xs">{t.topic}</span>
                    <span className={`font-medium ${t.accuracy < 50 ? "text-red-500" : t.accuracy < 70 ? "text-amber-600" : "text-[#10B981]"}`}>
                      {t.accuracy}%
                    </span>
                    <span className="text-muted-foreground text-xs">{t.total} attempts</span>
                  </div>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${t.accuracy < 50 ? "bg-red-500" : t.accuracy < 70 ? "bg-[#2563EB]" : "bg-[#10B981]"}`}
                    style={{ width: `${t.accuracy}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
