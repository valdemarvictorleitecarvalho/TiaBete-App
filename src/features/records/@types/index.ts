export type RecordPeriod = "1D" | "7D" | "30D";

export type GlucoseSource = "sensor" | "manual";
export type InsulinType = "basal" | "bolus";
export type InsulinReason = "meal" | "correction";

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

export interface MealEntry {
  id: string;
  timestamp: string;
  carbs: number;
  protein: number;
  fat: number;
  fiber: number;
  calories: number;
  description?: string;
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

export interface ClinicalStats {
  averageGlucose: number;
  gmi: number; 
  stdDev: number; 
  cv: number; 
  tir: {
    veryLow: number; 
    low: number;     
    target: number;  
    high: number;    
    veryHigh: number;
  };
  totalInsulinAvg: number;
  basalBolusRatio: string; 
  avgCarbs: number;
}