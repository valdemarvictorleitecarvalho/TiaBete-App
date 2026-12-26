import { format } from "date-fns";
import type { ClinicalStats, GlucoseEntry, InsulinEntry, Records } from "../@types";

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

/** Ranges of the international time in range consensus (doi 10.2337/dci19-0028). */
function shareByRange(values: number[]): ClinicalStats["tir"] {
  const share = (fn: (v: number) => boolean) =>
    (values.filter(fn).length / values.length) * 100;

  return {
    veryLow: share((v) => v < 54),
    low: share((v) => v >= 54 && v < 70),
    target: share((v) => v >= 70 && v <= 180),
    high: share((v) => v > 180 && v <= 250),
    veryHigh: share((v) => v > 250),
  };
}

function summarizeGlucose(readings: GlucoseEntry[]) {
  const values = readings.map((d) => d.value);
  if (!values.length) {
    return { averageGlucose: null, stdDev: null, cv: null, tir: null };
  }

  const avg = mean(values);
  // A single reading has no variability to report.
  const stdDev = values.length < 2 ? null : Math.sqrt(mean(values.map((v) => (v - avg) ** 2)));

  return {
    averageGlucose: Math.round(avg),
    stdDev: stdDev === null ? null : Math.round(stdDev),
    // Unrounded: it is compared with a limit. Multiplying first keeps an exact 36 exact.
    cv: stdDev === null ? null : (stdDev * 100) / avg,
    tir: shareByRange(values),
  };
}

/** Days without a recorded dose are left out: the app cannot tell "none" from "not recorded". */
function averageDailyInsulin(doses: InsulinEntry[]): number | null {
  if (!doses.length) return null;

  const days = new Set(doses.map((d) => format(new Date(d.timestamp), "yyyy-MM-dd")));
  const units = doses.reduce((sum, d) => sum + d.units, 0);

  return Math.round((units / days.size) * 10) / 10;
}

/**
 * Returns null only when nothing at all was recorded. Without glucose readings the glucose
 * figures are null, and without doses `totalInsulinAvg` is null.
 */
export function calculateClinicalStats({ glucose, insulin, meals }: Records): ClinicalStats | null {
  if (!glucose.length && !insulin.length && !meals.length) return null;

  return { ...summarizeGlucose(glucose), totalInsulinAvg: averageDailyInsulin(insulin) };
}
