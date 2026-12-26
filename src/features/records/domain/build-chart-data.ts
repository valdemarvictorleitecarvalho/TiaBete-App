import { differenceInMinutes, startOfDay } from "date-fns";
import type {
  ChartDataPoint,
  GlucoseEntry,
  InsulinEntry,
  MealEntry,
  RecordPeriod,
} from "../@types";

/** A dose or meal is drawn only when a reading is less than this many minutes away. */
const EVENT_WINDOW_MINUTES = 20;

/** Events keyed by the index of the reading closest to each one, within the window. */
function groupByNearestReading<T extends { timestamp: string }>(
  events: T[],
  readings: GlucoseEntry[]
): Map<number, T[]> {
  const groups = new Map<number, T[]>();

  events.forEach((event) => {
    const time = new Date(event.timestamp);
    let nearest = -1;
    let nearestDistance = Infinity;

    readings.forEach((reading, index) => {
      const readingTime = new Date(reading.timestamp);
      const distance = Math.abs(time.getTime() - readingTime.getTime());

      if (
        distance < nearestDistance &&
        Math.abs(differenceInMinutes(time, readingTime)) < EVENT_WINDOW_MINUTES
      ) {
        nearest = index;
        nearestDistance = distance;
      }
    });

    if (nearest >= 0) groups.set(nearest, [...(groups.get(nearest) ?? []), event]);
  });

  return groups;
}

/** One point per local calendar day, placed at its midnight. */
function buildDailyAverages(readings: GlucoseEntry[]): ChartDataPoint[] {
  const dailyMap = new Map<number, number[]>();

  readings.forEach((d) => {
    const day = startOfDay(new Date(d.timestamp)).getTime();
    dailyMap.set(day, [...(dailyMap.get(day) ?? []), d.value]);
  });

  return Array.from(dailyMap.entries())
    .map(([timestamp, values]) => ({
      timestamp,
      glucose: Math.round(
        values.reduce((a, b) => a + b, 0) / values.length
      ),
    }))
    .sort((a, b) => a.timestamp - b.timestamp);
}

/**
 * One point per reading, except over 30 days, which shows one average per day and no
 * insulin or carbs. Each dose and meal appears once, on its nearest reading. Those sharing
 * a reading are summed, and the point takes the reason of the last dose.
 */
export function buildChartData(
  readings: GlucoseEntry[],
  insulin: InsulinEntry[],
  meals: MealEntry[],
  period: RecordPeriod
): ChartDataPoint[] {
  if (!readings.length) return [];
  if (period === "30D") return buildDailyAverages(readings);

  const insulinByReading = groupByNearestReading(insulin, readings);
  const mealsByReading = groupByNearestReading(meals, readings);

  return readings.map((d, index) => {
    const doses = insulinByReading.get(index);
    const eaten = mealsByReading.get(index);

    return {
      timestamp: new Date(d.timestamp).getTime(),
      glucose: d.value,
      glucoseSource: d.source,
      isHigh: d.value > 180,
      isLow: d.value < 70,
      insulin: doses?.reduce((sum, i) => sum + i.units, 0),
      insulinType: doses?.at(-1)?.reason,
      carbs: eaten?.reduce((sum, m) => sum + m.carbs, 0),
      mealDescription:
        eaten?.map((m) => m.description).filter(Boolean).join(", ") || undefined,
    };
  });
}
