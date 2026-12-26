import { endOfDay, startOfDay, subDays } from "date-fns";
import type { RecordPeriod, RecordRange } from "../@types";

const DAYS_BY_PERIOD: Record<RecordPeriod, number> = {
  "1D": 1,
  "7D": 7,
  "30D": 30,
};

/**
 * The daily view follows `specificDate`; the overviews always end on `now`'s day.
 * Both ends are bounds of whole days in the device's time zone.
 */
export function getPeriodRange(period: RecordPeriod, specificDate: Date, now: Date): RecordRange {
  if (period === "1D") {
    return { start: startOfDay(specificDate), end: endOfDay(specificDate) };
  }

  // Whole local days, counting today.
  return { start: startOfDay(subDays(now, DAYS_BY_PERIOD[period] - 1)), end: endOfDay(now) };
}
