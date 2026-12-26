import type { InsulinReason, InsulinType } from "@shared/services/register-insulin/@types";

/** Length of the window shown: one chosen day, or the last 7 or 30 days. */
export type RecordPeriod = "1D" | "7D" | "30D";

export type GlucoseSource = "sensor" | "manual";
export type { InsulinReason, InsulinType };

export interface GlucoseEntry {
  id: string;
  /** ISO 8601 instant. */
  timestamp: string; 
  /** In mg/dL. */
  value: number;
  source: GlucoseSource;
}

export interface InsulinEntry {
  id: string;
  timestamp: string;
  units: number;
  type: InsulinType;
  reason: InsulinReason;
}

export interface MealFoodItem {
  food_name: string;
  grams: number;
  portion_label?: string;
}

/** Nutrient totals are in grams and `calories` in kcal, already summed over `foods`. */
export interface MealEntry {
  id: string;
  timestamp: string;
  carbs: number;
  protein: number;
  fat: number;
  fiber: number;
  calories: number;
  description?: string;
  foods: MealFoodItem[];
  /** Single-food shape: `getRecords` fills `foods` and leaves these three unset. */
  food_name?: string; 
  grams?: number;
  portion_label?: string;
}

export interface ChartDataPoint {
  /** Epoch milliseconds. */
  timestamp: number; 
  glucose?: number;
  glucoseSource?: GlucoseSource;
  insulin?: number; 
  /** Reason of the dose drawn on the point. */
  insulinType?: InsulinReason;
  carbs?: number;  
  mealDescription?: string;
  /** Above 180 mg/dL. */
  isHigh?: boolean;
  /** Below 70 mg/dL. */
  isLow?: boolean;
}

/** Null means there is not enough data to calculate the value. */
export interface ClinicalStats {
  /** In mg/dL, rounded. */
  averageGlucose: number | null;
  /** Population standard deviation in mg/dL, rounded. */
  stdDev: number | null;
  /** Coefficient of variation in percent, not rounded. */
  cv: number | null;
  /** Percentage of readings (not of time) in each range. */
  tir: {
    veryLow: number; 
    low: number;     
    target: number;  
    high: number;    
    veryHigh: number;
  } | null;
  /** Units per day, averaged over the days that have at least one dose. */
  totalInsulinAvg: number | null;
}

export interface RecordRange {
  start: Date;
  end: Date;
}

export interface Records {
  glucose: GlucoseEntry[];
  insulin: InsulinEntry[];
  meals: MealEntry[];
}
