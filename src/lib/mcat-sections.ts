export const MCAT_SECTIONS = {
  cp: {
    label: "Chemical & Physical Foundations",
    short: "C/P",
    questions: 59,
    timeSeconds: 5700, // 95 min
    topicSlugs: ["general-chemistry", "organic-chemistry", "physics"],
    color: "text-[#2563EB]",
    bg: "bg-[#2563EB]/10",
    border: "border-[#2563EB]/30",
  },
  cars: {
    label: "Critical Analysis & Reasoning",
    short: "CARS",
    questions: 53,
    timeSeconds: 5400, // 90 min
    topicSlugs: ["humanities", "social-sciences"],
    color: "text-[#10B981]",
    bg: "bg-[#10B981]/10",
    border: "border-[#10B981]/30",
  },
  bb: {
    label: "Biological & Biochemical Foundations",
    short: "B/B",
    questions: 59,
    timeSeconds: 5700, // 95 min
    topicSlugs: ["biochemistry", "cell-biology", "molecular-biology", "genetics"],
    color: "text-[#10B981]",
    bg: "bg-[#10B981]/10",
    border: "border-[#10B981]/30",
  },
  ps: {
    label: "Psychological & Social Foundations",
    short: "P/S",
    questions: 59,
    timeSeconds: 5700, // 95 min
    topicSlugs: ["psychology", "sociology"],
    color: "text-[#2563EB]",
    bg: "bg-[#2563EB]/10",
    border: "border-[#2563EB]/30",
  },
} as const;

export type McatSection = keyof typeof MCAT_SECTIONS;
export const SECTION_ORDER: McatSection[] = ["cp", "cars", "bb", "ps"];
export const TOTAL_QUESTIONS = 230;
export const MCAT_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000; // 2 weeks

export function scaleMcatScore(correct: number, total: number): number {
  // Scale raw score to MCAT section scale 118-132
  const pct = total > 0 ? correct / total : 0;
  return Math.round(118 + pct * 14);
}
