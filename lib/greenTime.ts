// The signal rule from BengaluruTrafficAI's signal_service.py, as described in its report:
// each lane gets 120 s × its share of vehicles, clamped to 10–60 s; if every lane is empty, 20 s each.
export const CYCLE = 120;
export const MIN_GREEN = 10;
export const MAX_GREEN = 60;
export const EMPTY_GREEN = 20;

export function greenTimes(counts: number[]): number[] {
  const total = counts.reduce((a, b) => a + Math.max(0, b), 0);
  if (total === 0) return counts.map(() => EMPTY_GREEN);
  return counts.map((c) => {
    const raw = (CYCLE * Math.max(0, c)) / total;
    return Math.round(Math.min(MAX_GREEN, Math.max(MIN_GREEN, raw)));
  });
}
