import type { GlucoseEntry, InsulinEntry, MealEntry } from "@features/records/@types";

export interface ExportRecordCSVProps {
    rawData: GlucoseEntry[];
    insulinData: InsulinEntry[];
    mealData: MealEntry[];
}