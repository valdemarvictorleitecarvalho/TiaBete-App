import type { InsulinReason, InsulinType } from "@shared/services/register-insulin/@types";

export type RecordPeriod = "1D" | "7D" | "30D";

export type GlucoseSource = "sensor" | "manual";
export type { InsulinReason, InsulinType };

export interface GlucoseEntry {
  id: string;
  timestamp: string; 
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
  food_name?: string; 
  grams?: number;
  portion_label?: string;
}

export interface ChartDataPoint {
  timestamp: number; 
  glucose?: number;
  glucoseSource?: GlucoseSource;
  insulin?: number; 
  carbs?: number;  
  isHigh?: boolean;
  isLow?: boolean;
}

/** Null means there is not enough data to calculate the value. */
export interface ClinicalStats {
  averageGlucose: number | null;
  stdDev: number | null;
  cv: number | null;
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
