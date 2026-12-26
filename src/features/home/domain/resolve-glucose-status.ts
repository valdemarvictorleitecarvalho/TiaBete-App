import type { GlucoseStatus } from "../@types";

type Goals = { min_glucose?: number | null; max_glucose?: number | null };

const DEFAULT_MIN_GLUCOSE = 70;
const DEFAULT_MAX_GLUCOSE = 180;

/** Both limits belong to the target range. A missing goal falls back to the default. */
export function resolveGlucoseStatus(value: number, goals: Goals | null | undefined): GlucoseStatus {
  if (value < (goals?.min_glucose ?? DEFAULT_MIN_GLUCOSE)) return "low";
  if (value > (goals?.max_glucose ?? DEFAULT_MAX_GLUCOSE)) return "high";
  return "normal";
}
