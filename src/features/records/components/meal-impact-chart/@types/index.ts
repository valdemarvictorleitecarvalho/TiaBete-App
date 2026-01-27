import type { GlucoseEntry, InsulinEntry, MealEntry } from "@features/records/@types";

export type MealImpactChartProps = {
  glucoseData: GlucoseEntry[];
  insulinData: InsulinEntry[];
  mealData: MealEntry[];
};

export type MacroItemProps = {
  value: number;
  label: string;
  className: string;
};