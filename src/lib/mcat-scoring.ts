// MCAT scoring: each section 118-132, composite 472-528

export const MCAT_SECTIONS = ["cp", "cars", "bb", "ps"] as const;
export type McatSection = (typeof MCAT_SECTIONS)[number];

export const SECTION_MIN = 118;
export const SECTION_MAX = 132;
export const COMPOSITE_MIN = 472;
export const COMPOSITE_MAX = 528;

export function calcSectionScore(correct: number, total: number): number {
  if (total === 0) return SECTION_MIN;
  const accuracy = correct / total;
  return Math.round(SECTION_MIN + accuracy * (SECTION_MAX - SECTION_MIN));
}

export function calcComposite(sections: {
  cp?: number;
  cars?: number;
  bb?: number;
  ps?: number;
}): number {
  const scores = [
    sections.cp ?? SECTION_MIN,
    sections.cars ?? SECTION_MIN,
    sections.bb ?? SECTION_MIN,
    sections.ps ?? SECTION_MIN,
  ];
  return scores.reduce((a, b) => a + b, 0);
}

export function subjectToSection(subject: string): McatSection {
  if (subject === "cp") return "cp";
  if (subject === "cars") return "cars";
  if (subject === "bb") return "bb";
  if (subject === "ps") return "ps";
  return "bb"; // fallback for legacy math/reading-writing content
}
