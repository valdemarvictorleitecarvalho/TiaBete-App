import type { ClinicalStats, GlucoseEntry } from "../@types";

export function calculateClinicalStats(readings: GlucoseEntry[]): ClinicalStats | null {
  if (!readings.length) return null;

  const values = readings.map((d) => d.value);
  const total = values.length;
  const sum = values.reduce((a, b) => a + b, 0);
  const avg = sum / total;

  const stdDev = Math.sqrt(
    values.reduce((acc, v) => acc + Math.pow(v - avg, 2), 0) / total
  );

  const cv = (stdDev / avg) * 100;

  const count = (fn: (v: number) => boolean) =>
    values.filter(fn).length;

  return {
    averageGlucose: Math.round(avg),
    gmi: Number((3.31 + 0.02392 * avg).toFixed(1)),
    stdDev: Math.round(stdDev),
    cv: Math.round(cv),
    tir: {
      veryLow: (count((v) => v < 54) / total) * 100,
      low: (count((v) => v >= 54 && v < 70) / total) * 100,
      target: (count((v) => v >= 70 && v <= 180) / total) * 100,
      high: (count((v) => v > 180 && v <= 250) / total) * 100,
      veryHigh: (count((v) => v > 250) / total) * 100,
    },
    // Fixed placeholders: they are not computed from any record yet.
    totalInsulinAvg: 29,
    basalBolusRatio: "45/55",
    avgCarbs: 235,
  };
}
