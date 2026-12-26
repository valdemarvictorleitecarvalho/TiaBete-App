import type { GlucoseEntry, InsulinEntry, MealEntry } from "@features/records/@types";

export type RecordsTableProps = {
  glucoseData: GlucoseEntry[];
  insulinData: InsulinEntry[];
  mealData: MealEntry[];
};

export type UnifiedRow = {
  /** Prefixed by kind, so that ids from different tables cannot collide. */
  id: string;
  originalTimestamp: string;
  /** Epoch milliseconds, used for sorting. */
  timestamp: number;
  type: "glucose" | "insulin" | "meal";
  data: GlucoseEntry | InsulinEntry | MealEntry;
};