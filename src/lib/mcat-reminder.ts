export type McatReminderCheckpoint = "90d" | "30d" | "14d" | "final_week" | "expired";

export type McatReminderTone = "urgent" | "steady" | "reassuring";

/** Calendar-day difference between today and `testDate` ("YYYY-MM-DD"),
 *  midnight-zeroed on both sides so partial days never round the wrong way. */
export function daysUntil(testDate: string, today: Date = new Date()): number {
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  const end = new Date(`${testDate}T00:00:00`);
  end.setHours(0, 0, 0, 0);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((end.getTime() - start.getTime()) / msPerDay);
}

/** Which reminder checkpoint (if any) `daysUntilTest` falls into. Null when
 *  no reminder is due yet (still comfortably ahead of the 90-day window). */
export function getCheckpoint(daysUntilTest: number): McatReminderCheckpoint | null {
  if (daysUntilTest < 0) return "expired";
  if (daysUntilTest <= 7) return "final_week";
  if (daysUntilTest <= 14) return "14d";
  if (daysUntilTest <= 30) return "30d";
  if (daysUntilTest <= 90) return "90d";
  return null;
}

/** Message tone from the gap between current Skill Score (0-100, nullable —
 *  no diagnostic taken yet) and Target Score (the literal MCAT number, e.g.
 *  515). Skill Score has no MCAT-scale meaning on its own, so this only
 *  looks at how far into its own 0-100 range the score sits: low = urgent,
 *  mid = steady, high = reassuring. `targetScore` is accepted for future
 *  tuning (e.g. weighting urgency by how ambitious the target is) but isn't
 *  used yet — kept in the signature so callers don't need to change later. */
export function toneForGap(
  skillScore: number | null,
  _targetScore: number
): McatReminderTone {
  if (skillScore === null) return "steady";
  if (skillScore < 40) return "urgent";
  if (skillScore < 70) return "steady";
  return "reassuring";
}
