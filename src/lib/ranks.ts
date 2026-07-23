// Approximate percentile of a composite MCAT score using AAMC's published
// total-score distribution (mean ~500.5, SD ~9.3) and the standard normal CDF.
export function compositeToPercentile(composite: number): number {
  const mean = 500.5;
  const sd = 9.3;
  const z = (composite - mean) / sd;
  // Abramowitz & Stegun normal CDF approximation
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  let prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  prob = z > 0 ? 1 - prob : prob;
  return Math.max(1, Math.min(99, Math.round(prob * 100)));
}

export type Tier = {
  name: string;
  xpThreshold: number;
  emoji: string;
  color: string;
};

export const TIERS: Tier[] = [
  { name: "Rookie",   xpThreshold: 0,     emoji: "🪨", color: "text-slate-400" },
  { name: "Scholar",  xpThreshold: 200,   emoji: "📚", color: "text-blue-400" },
  { name: "Achiever", xpThreshold: 600,   emoji: "⚔️",  color: "text-green-400" },
  { name: "Expert",   xpThreshold: 1500,  emoji: "🔮", color: "text-purple-400" },
  { name: "Master",   xpThreshold: 3000,  emoji: "🏹", color: "text-athena-blue" },
  { name: "Elite",    xpThreshold: 5000,  emoji: "👑", color: "text-athena-green" },
  { name: "Legend",   xpThreshold: 10000, emoji: "✨", color: "text-rose-400" },
];

export function getTier(totalXp: number): Tier {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (totalXp >= TIERS[i].xpThreshold) return TIERS[i];
  }
  return TIERS[0];
}

export function getNextTier(totalXp: number): Tier | null {
  const current = getTier(totalXp);
  const idx = TIERS.indexOf(current);
  return idx < TIERS.length - 1 ? TIERS[idx + 1] : null;
}

export function getTierProgress(totalXp: number) {
  const current = getTier(totalXp);
  const next = getNextTier(totalXp);

  if (!next) return { current, next: null, pct: 100, xpToNext: 0 };

  const range = next.xpThreshold - current.xpThreshold;
  const progress = totalXp - current.xpThreshold;
  const pct = Math.min(Math.round((progress / range) * 100), 100);

  return { current, next, pct, xpToNext: next.xpThreshold - totalXp };
}

// --- Badges ---

export type Badge = {
  id: string;
  name: string;
  description: string;
  emoji: string;
  unlocked: boolean;
};

type BadgeInput = {
  questsCompleted: number;
  totalQuestions: number;
  accuracy: number;
  streak: number;
  bestStreak: number;
  totalXp: number;
  composite: number | null;
};

export function computeBadges(data: BadgeInput): Badge[] {
  const { questsCompleted, totalQuestions, accuracy, streak, bestStreak, totalXp, composite } = data;

  return [
    {
      id: "first_quest",
      name: "First Quest",
      description: "Complete your first daily quest",
      emoji: "🎯",
      unlocked: questsCompleted >= 1,
    },
    {
      id: "streak_3",
      name: "Streak Keeper",
      description: "Maintain a 3-day streak",
      emoji: "🔥",
      unlocked: bestStreak >= 3,
    },
    {
      id: "streak_7",
      name: "Week Warrior",
      description: "Maintain a 7-day streak",
      emoji: "⚔️",
      unlocked: bestStreak >= 7,
    },
    {
      id: "streak_30",
      name: "Month Master",
      description: "Maintain a 30-day streak",
      emoji: "📅",
      unlocked: bestStreak >= 30,
    },
    {
      id: "centurion",
      name: "Centurion",
      description: "Answer 100 questions",
      emoji: "💯",
      unlocked: totalQuestions >= 100,
    },
    {
      id: "scholar",
      name: "Scholar",
      description: "Answer 500 questions",
      emoji: "📚",
      unlocked: totalQuestions >= 500,
    },
    {
      id: "sharp_mind",
      name: "Sharp Mind",
      description: "Achieve 90%+ accuracy (min 20 questions)",
      emoji: "🧠",
      unlocked: totalQuestions >= 20 && accuracy >= 90,
    },
    {
      id: "xp_500",
      name: "XP Grinder",
      description: "Earn 500 XP",
      emoji: "⚡",
      unlocked: totalXp >= 500,
    },
    {
      id: "mcat_510",
      name: "MCAT Ready",
      description: "Reach a composite score of 510+",
      emoji: "🏆",
      unlocked: (composite ?? 0) >= 510,
    },
    {
      id: "mcat_520",
      name: "Top Scorer",
      description: "Reach a composite score of 520+",
      emoji: "🌟",
      unlocked: (composite ?? 0) >= 520,
    },
    {
      id: "quest_10",
      name: "Quest Runner",
      description: "Complete 10 daily quests",
      emoji: "🗺️",
      unlocked: questsCompleted >= 10,
    },
    {
      id: "quest_30",
      name: "Dedicated",
      description: "Complete 30 daily quests",
      emoji: "🎖️",
      unlocked: questsCompleted >= 30,
    },
  ];
}
