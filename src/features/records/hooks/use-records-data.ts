import { useState, useEffect, useMemo } from "react";
import { buildChartData } from "../domain/build-chart-data";
import { calculateClinicalStats } from "../domain/calculate-clinical-stats";
import { getPeriodRange } from "../domain/get-period-range";
import { getRecords } from "../services/get-records";
import type { RecordPeriod, Records } from "../@types";

const NO_RECORDS: Records = { glucose: [], insulin: [], meals: [] };

export const useRecordsData = () => {
  const [period, setPeriod] = useState<RecordPeriod>("1D");
  const [specificDate, setSpecificDate] = useState<Date>(() => new Date());

  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<Records>(NO_RECORDS);
  const { glucose: rawData, insulin: insulinData, meals: mealData } = records;

  useEffect(() => {
    let cancelled = false;

    const timeoutId = setTimeout(async () => {
      setLoading(true);

      const next = await getRecords(getPeriodRange(period, specificDate, new Date()));
      if (cancelled) return;

      setRecords(next);
      setLoading(false);
    }, 800);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [period, specificDate]);

  const stats = useMemo(() => calculateClinicalStats(records), [records]);

  const chartData = useMemo(
    () => buildChartData(rawData, insulinData, mealData, period),
    [rawData, insulinData, mealData, period]
  );

  return {
    loading,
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