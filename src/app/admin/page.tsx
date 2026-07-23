"use client";

import { useQuery } from "@tanstack/react-query";
import { Users, BookOpen, Zap, Target, TrendingUp, Activity } from "lucide-react";
import Link from "next/link";

function StatCard({
  label, value, sub, icon: Icon, color,
}: { label: string; value: string | number; sub?: string; icon: any; color: string }) {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-xs uppercase tracking-wider">{label}</p>
          <p className="text-foreground text-3xl font-bold mt-1">{value}</p>
          {sub && <p className="text-muted-foreground text-xs mt-1">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}

export default function AdminOverview() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => fetch("/api/admin/stats").then((r) => r.json()),
    staleTime: 30_000,
  });

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 space-y-4">
        <div className="h-8 w-48 bg-muted rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="h-28 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Overview</h1>
        <p className="text-muted-foreground text-sm mt-1">Athena platform at a glance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Users" value={data?.totalUsers ?? 0} icon={Users} color="bg-[#2563EB]/10 text-[#2563EB]" />
        <StatCard label="Active Today" value={data?.activeToday ?? 0} sub="quests completed" icon={Activity} color="bg-[#10B981]/10 text-[#10B981]" />
        <StatCard label="Total Quests" value={data?.totalQuests ?? 0} sub="all time completed" icon={Target} color="bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/15" />
        <StatCard label="Total Questions" value={(data?.totalProblems ?? 0).toLocaleString()} sub="in question bank" icon={BookOpen} color="bg-purple-500/10 text-purple-500" />
        <StatCard label="Avg Accuracy" value={`${data?.avgAccuracy ?? 0}%`} sub="across all quests" icon={TrendingUp} color="bg-rose-500/10 text-rose-500" />
        <StatCard label="New This Week" value={data?.newUsersThisWeek ?? 0} sub="users joined" icon={Users} color="bg-[#2563EB]/10 text-[#2563EB]" />
        <StatCard label="Total XP Given" value={(data?.totalXpDistributed ?? 0).toLocaleString()} sub="across all users" icon={Zap} color="bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/15" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
          <h2 className="text-foreground font-semibold mb-4">Quick Links</h2>
          <div className="space-y-2">
            {[
              { href: "/admin/users", label: "Manage Users", desc: "View, search and manage all users" },
              { href: "/admin/questions", label: "Question Bank", desc: "Add, edit or delete MCAT questions" },
              { href: "/admin/analytics", label: "Analytics", desc: "Daily activity & weak topic insights" },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="flex items-center justify-between p-3 rounded-lg border border-[#E5E7EB] bg-muted/40 hover:border-[#2563EB]/30 hover:bg-[#2563EB]/5 transition-all group"
              >
                <div>
                  <p className="text-foreground text-sm font-medium group-hover:text-[#2563EB] transition-colors">{l.label}</p>
                  <p className="text-muted-foreground text-xs">{l.desc}</p>
                </div>
                <span className="text-muted-foreground group-hover:text-[#2563EB] transition-colors">→</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
          <h2 className="text-foreground font-semibold mb-4">Platform Health</h2>
          <div className="space-y-3">
            {[
              { label: "Question Bank", value: data?.totalProblems ?? 0, max: 5000, color: "bg-[#10B981]" },
              { label: "User Engagement", value: data?.activeToday ?? 0, max: data?.totalUsers ?? 1, color: "bg-[#10B981]" },
              { label: "Avg Accuracy", value: data?.avgAccuracy ?? 0, max: 100, color: "bg-[#2563EB]" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="text-muted-foreground">{item.value} / {item.max}</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full transition-all`}
                    style={{ width: `${Math.min(100, Math.round((item.value / item.max) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
