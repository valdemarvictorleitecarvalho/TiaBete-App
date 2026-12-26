import { differenceInMinutes } from "date-fns";
import type {
  ChartDataPoint,
  GlucoseEntry,
  GlucoseSource,
  InsulinEntry,
  MealEntry,
  RecordPeriod,
} from "../@types";

/** A dose or meal is drawn on the readings less than this many minutes away. */
const EVENT_WINDOW_MINUTES = 20;

const isNear = (event: { timestamp: string }, reading: GlucoseEntry) =>
  Math.abs(
    differenceInMinutes(new Date(event.timestamp), new Date(reading.timestamp))
  ) < EVENT_WINDOW_MINUTES;

function buildDailyAverages(readings: GlucoseEntry[]): ChartDataPoint[] {
  const dailyMap = new Map<string, number[]>();

  readings.forEach((d) => {
    const day = d.timestamp.split("T")[0];
    dailyMap.set(day, [...(dailyMap.get(day) ?? []), d.value]);
  });

  return Array.from(dailyMap.entries())
    .map(([dateStr, values]) => ({
      timestamp: new Date(dateStr).getTime(),
      glucose: Math.round(
        values.reduce((a, b) => a + b, 0) / values.length
      ),
      glucoseSource: "sensor" as GlucoseSource,
    }))
    .sort((a, b) => a.timestamp - b.timestamp);
}

/** One point per reading, except over 30 days, which shows one average per day. */
export function buildChartData(
  readings: GlucoseEntry[],
  insulin: InsulinEntry[],
  meals: MealEntry[],
  period: RecordPeriod
): ChartDataPoint[] {
  if (!readings.length) return [];
  if (period === "30D") return buildDailyAverages(readings);

  return readings.map((d) => {
    const insulinEvent = insulin.find((i) => isNear(i, d));
    const mealEvent = meals.find((m) => isNear(m, d));

    return {
      timestamp: new Date(d.timestamp).getTime(),
      glucose: d.value,
      glucoseSource: d.source,
      isHigh: d.value > 180,
      isLow: d.value < 70,
      insulin: insulinEvent?.units,
      insulinType: insulinEvent?.reason,
      carbs: mealEvent?.carbs,
      mealDescription: mealEvent?.description,
    };
  });
}
