"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "@/hooks/use-current-user";
import { WelcomeHeader } from "@/components/dashboard/welcome-header";
import { McatScoreCard } from "@/components/dashboard/mcat-score-card";
import { DailyStudyReminder } from "@/components/dashboard/daily-study-reminder";
import { DailyQuestCard } from "@/components/dashboard/daily-quest-card";
import { ProgressHistoryCard } from "@/components/dashboard/progress-history-card";
import { BattleZones } from "@/components/dashboard/battle-zones";
import { CompanionCard } from "@/components/dashboard/companion-card";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { FriendsLeaderboard } from "@/components/dashboard/friends-leaderboard";
import { FullMcatCard } from "@/components/dashboard/full-mcat-card";
import { McatCountdownBanner } from "@/components/dashboard/mcat-countdown-banner";

type StreakDay = {
  day: string;
  completed: boolean;
  isPast: boolean;
};

type BattleZone = {
  name: string;
  slug: string;
  done: number;
};

type FriendScore = {
  id: string;
  displayName: string | null;
  avatarUrl: string | null;
  totalScore: number;
  weeklyDelta: number;
};

type DashboardData = {
  user: {
    displayName: string | null;
    skillScore: number | null;
    avatarUrl: string | null;
    targetScore: number | null;
    currentComposite: number | null;
    currentCp: number | null;
    currentCars: number | null;
    currentBb: number | null;
    currentPs: number | null;
    startComposite: number | null;
  };
  upcomingSessions: unknown[];
  queueItems: unknown[];
  totalQueueCount: number;
  completedLessonCount: number;
  completedSessions: number;
  totalSessions: number;
  streak: number;
  totalScore: number;
  weeklyDelta: number;
  topics: { slug: string; name: string; subtopicCount: number }[];
  weeklyStreakDays: StreakDay[];
  battleZones: BattleZone[];
  todayStudyTime: string | null;
  targetScore: number | null;
  friendsScores: FriendScore[];
  pendingRequests: { requesterId: string; displayName: string | null; avatarUrl: string | null }[];
};

const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const staggerItem = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export default function DashboardPage() {
  const router = useRouter();
  const { data: userData, loading: userLoading } = useCurrentUser();

  const readyToLoad =
    !userLoading && !!userData && userData.user.onboardingCompleted;


  const { data, isLoading: dashLoading, isError } = useQuery<DashboardData>({
    queryKey: ["dashboard"],
    queryFn: () =>
      fetch("/api/dashboard").then((r) => {
        if (!r.ok) throw new Error("Failed to load");
        return r.json();
      }),
    staleTime: 60_000,
    enabled: readyToLoad,
  });

  useEffect(() => {
    if (userLoading || !userData) return;
    if (!userData.user.onboardingCompleted && !userData.isAdmin) {
      router.replace("/onboarding");
    }
  }, [userData, userLoading, router]);

  useEffect(() => {
    if (isError) toast.error("Failed to load dashboard");
  }, [isError]);

  const loading = userLoading || dashLoading || !data;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div>
          <div className="mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-6">
            <div className="h-8 w-48 animate-pulse rounded-xl bg-muted" />
            <div className="mt-6 grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-5">
              <div className="space-y-4 sm:space-y-6 lg:col-span-3">
                <div className="h-48 animate-pulse rounded-2xl border border-border bg-muted" />
                <div className="h-32 animate-pulse rounded-2xl border border-border bg-muted" />
                <div className="h-20 animate-pulse rounded-2xl border border-border bg-muted" />
              </div>
              <div className="space-y-4 sm:space-y-6 lg:col-span-2">
                <div className="h-20 animate-pulse rounded-2xl border border-border bg-muted" />
                <div className="h-32 animate-pulse rounded-2xl border border-border bg-muted" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] dashboard-container bg-background">
      <style dangerouslySetInnerHTML={{ __html: `
        .dashboard-container {
          color: var(--foreground) !important;
          background: linear-gradient(135deg, #ffffff 0%, #f4f9f7 40%, #eef6f4 100%) !important;
        }

        /* Specific welcome header subtitle style override */
        .dashboard-container .welcome-header-subtitle {
          color: var(--foreground) !important;
          font-weight: 800 !important;
        }

        .dashboard-container .welcome-header-name {
          color: #2563EB !important;
          font-weight: 800 !important;
        }

        /* Cards */
        .dashboard-container .bg-card,
        .dashboard-container [class*="border-athena-amber/30"] {
          background: var(--card) !important;
          border: 1px solid var(--border) !important;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05) !important;
          border-radius: 1rem !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }

        /* Card hover states */
        .dashboard-container .bg-card:hover,
        .dashboard-container [class*="border-athena-amber/30"]:hover {
          border-color: rgba(104, 178, 152, 0.35) !important;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08) !important;
          transform: translateY(-2px) !important;
        }

        /* Active highlight accents */
        .dashboard-container .text-athena-amber,
        .dashboard-container .text-athena-amber * {
          color: var(--athena-blue) !important;
        }

        /* Buttons inside dashboard cards */
        .dashboard-container .bg-card button,
        .dashboard-container .bg-card a.bg-primary {
          background-color: #68b298 !important;
          color: #ffffff !important;
          font-weight: 600 !important;
          border-radius: 0.75rem !important;
          transition: all 0.2s ease !important;
        }

        .dashboard-container .bg-card button:hover,
        .dashboard-container .bg-card a.bg-primary:hover {
          background-color: #52947d !important;
        }

        /* ── Responsive: stack streak circles on very small screens ── */
        @media (max-width: 400px) {
          .quest-streak-circles {
            gap: 4px !important;
          }
          .quest-streak-circles > div > div:first-child {
            width: 32px !important;
            height: 32px !important;
            font-size: 11px !important;
          }
        }
      `}} />

      <div className="relative z-10">
        <div className="relative z-20 px-3 py-4 sm:px-6 sm:py-6">
          <motion.div
            className="mx-auto max-w-5xl"
            variants={staggerContainer}
            initial="hidden"
            animate="show"
          >
            {/* Welcome */}
            <motion.div variants={staggerItem}>
              <WelcomeHeader
                displayName={data.user.displayName}
                avatarUrl={data.user.avatarUrl}
              />
            </motion.div>

            <motion.div variants={staggerItem} className="mt-4">
              <McatCountdownBanner />
            </motion.div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-5">
              {/* Left column */}
              <motion.div
                className="space-y-4 sm:space-y-5 lg:col-span-3"
                variants={staggerContainer}
                initial="hidden"
                animate="show"
              >
                {/* MCAT Score - only show if there is a composite score */}
                {data.user.currentComposite !== null && (
                  <motion.div variants={staggerItem}>
                    <McatScoreCard
                      composite={data.user.currentComposite}
                      cp={data.user.currentCp}
                      cars={data.user.currentCars}
                      bb={data.user.currentBb}
                      ps={data.user.currentPs}
                      target={data.user.targetScore ?? data.targetScore}
                      startComposite={data.user.startComposite}
                    />
                  </motion.div>
                )}

                {/* Daily Practice */}
                <motion.div variants={staggerItem}>
                  <DailyQuestCard showEmptyScoreContext={data.user.currentComposite === null} />
                </motion.div>

                {/* Progress History (Combined Weekly/Monthly) */}
                <motion.div variants={staggerItem}>
                  <ProgressHistoryCard
                    streak={data.streak}
                    days={data.weeklyStreakDays}
                  />
                </motion.div>

                {/* MCAT Sections */}
                <motion.div variants={staggerItem}>
                  <BattleZones zones={data.battleZones} />
                </motion.div>
              </motion.div>

              {/* Right column */}
              <motion.div
                className="space-y-4 sm:space-y-5 lg:col-span-2"
                variants={staggerContainer}
                initial="hidden"
                animate="show"
              >
                {/* Study time reminder */}
                <motion.div variants={staggerItem}>
                  <DailyStudyReminder time={data.todayStudyTime} />
                </motion.div>

                {/* Current vs Target */}
                <motion.div variants={staggerItem}>
                  <StatsCards
                    currentComposite={data.user.currentComposite}
                    targetScore={data.user.targetScore ?? data.targetScore}
                  />
                </motion.div>

                {/* AI Companion */}
                <motion.div variants={staggerItem}>
                  <CompanionCard />
                </motion.div>

                {/* Full MCAT Test */}
                <motion.div variants={staggerItem}>
                  <FullMcatCard />
                </motion.div>

                {/* Friends */}
                <motion.div variants={staggerItem}>
                  <FriendsLeaderboard friends={data.friendsScores} pendingRequests={data.pendingRequests ?? []} />
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
