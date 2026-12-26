import { useState, useEffect, useMemo } from "react";
import { buildChartData } from "../domain/build-chart-data";
import { calculateClinicalStats } from "../domain/calculate-clinical-stats";
import { getPeriodRange } from "../domain/get-period-range";
import { getRecords } from "../services/get-records";
import type { RecordPeriod, Records } from "../@types";

const NO_RECORDS: Records = { glucose: [], insulin: [], meals: [] };

type Query = { period: RecordPeriod; specificDate: Date };
/** `records` is null when they could not be read. */
type Answer = { query: Query; records: Records | null };

/**
 * Records of the chosen period, with the stats and chart points derived from them.
 * Starts on today. While `status` is "loading" or "error" the lists are empty.
 */
export const useRecordsData = () => {
  const [query, setQuery] = useState<Query>(() => ({ period: "1D", specificDate: new Date() }));
  const [answer, setAnswer] = useState<Answer | null>(null);
  const { period, specificDate } = query;

  const setPeriod = (next: RecordPeriod) =>
    setQuery((current) => (current.period === next ? current : { ...current, period: next }));
  const setSpecificDate = (next: Date) => setQuery((current) => ({ ...current, specificDate: next }));

  useEffect(() => {
    let cancelled = false;

    void getRecords(getPeriodRange(query.period, query.specificDate, new Date()))
      .catch((error: unknown) => {
        console.error(error);
        return null;
      })
      .then((records) => {
        if (!cancelled) setAnswer({ query, records });
      });

    return () => {
      cancelled = true;
    };
  }, [query]);

  // An answer to an earlier choice is never shown under the current one.
  const current = answer?.query === query ? answer : null;
  const status = !current ? "loading" : current.records ? "ready" : "error";
  const records = current?.records ?? NO_RECORDS;
  const { glucose: rawData, insulin: insulinData, meals: mealData } = records;

  const stats = useMemo(() => calculateClinicalStats(records), [records]);

  const chartData = useMemo(
    () => buildChartData(rawData, insulinData, mealData, period),
    [rawData, insulinData, mealData, period]
  );

  return {
    status,
    period,
    setPeriod,
    specificDate,
    setSpecificDate,
    stats,
    chartData,
    rawData,
    insulinData,
    mealData,
  };
};
