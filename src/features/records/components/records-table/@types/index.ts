import type { GlucoseEntry, InsulinEntry, MealEntry } from "@features/records/@types";

export type RecordsTableProps = {
  glucoseData: GlucoseEntry[];
  insulinData: InsulinEntry[];
  mealData: MealEntry[];
};

export type UnifiedRow = {
  id: string;
  originalTimestamp: string;
  timestamp: number;
  type: "glucose" | "insulin" | "meal";
  data: GlucoseEntry | InsulinEntry | MealEntry;
};