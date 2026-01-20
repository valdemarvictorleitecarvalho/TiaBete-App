import { useState, useEffect, useMemo } from "react";
import {
  startOfDay,
  endOfDay,
  subDays,
  differenceInMinutes,
  eachMinuteOfInterval,
} from "date-fns";

import type {
  RecordPeriod,
  GlucoseEntry,
  ClinicalStats,
  ChartDataPoint,
  GlucoseSource,
  InsulinEntry,
  MealEntry,
} from "../@types";

export const useRecordsData = () => {
  const [period, setPeriod] = useState<RecordPeriod>("1D");
  const [specificDate, setSpecificDate] = useState<Date>(() => new Date());

  const [loading, setLoading] = useState(true);
  const [rawData, setRawData] = useState<GlucoseEntry[]>([]);
  const [insulinData, setInsulinData] = useState<InsulinEntry[]>([]);
  const [mealData, setMealData] = useState<MealEntry[]>([]);

  useEffect(() => {
    let cancelled = false;

    const timeoutId = setTimeout(() => {
      if (cancelled) return;

      setLoading(true);

      const now = new Date();
      let startDate = startOfDay(specificDate);
      let endDate = endOfDay(specificDate);

      if (period !== "1D") {
        const daysMap: Record<RecordPeriod, number> = {
          "1D": 1,
          "7D": 7,
          "30D": 30,
        };

        startDate = subDays(endOfDay(now), daysMap[period]);
        endDate = endOfDay(now);
      }

      const points: GlucoseEntry[] = [];
      const intervals = eachMinuteOfInterval(
        { start: startDate, end: endDate },
        { step: 15 }
      );

      intervals.forEach((date) => {
        const hour = date.getHours();
        let base = 100;

        if (hour > 8 && hour < 12) base = 140;
        if (hour > 13 && hour < 15) base = 130;
        if (hour > 19 && hour < 22) base = 160;

        const noise = Math.random() * 30 - 15;
        const value = Math.round(base + noise);

        points.push({
          id: date.toISOString(),
          timestamp: date.toISOString(),
          value: Math.max(40, value),
          source: Math.random() > 0.95 ? "manual" : "sensor",
        });
      });

      setRawData(points);

      setInsulinData([
        {
          id: "i1",
          timestamp: new Date(startDate.getTime() + 3600000 * 8).toISOString(),
          units: 6,
          type: "bolus",
          reason: "meal",
        },
        {
          id: "i2",
          timestamp: new Date(startDate.getTime() + 3600000 * 13).toISOString(),
          units: 8,
          type: "bolus",
          reason: "meal",
        },
        {
          id: "i3",
          timestamp: new Date(startDate.getTime() + 3600000 * 16).toISOString(),
          units: 2,
          type: "bolus",
          reason: "correction",
        },
      ]);

      setMealData([
        {
          id: "m1",
          timestamp: new Date(startDate.getTime() + 3600000 * 8.2).toISOString(),
          carbs: 45,
          description: "Café da Manhã",
          protein: 15,
          fat: 10,
          fiber: 20,
          calories: 100,
        },
        {
          id: "m2",
          timestamp: new Date(startDate.getTime() + 3600000 * 13.2).toISOString(),
          carbs: 60,
          description: "Almoço Executivo",
          protein: 30,
          fat: 22,
          fiber: 50,
          calories: 150,
        },
        {
          id: "m3",
          timestamp: new Date(startDate.getTime() + 3600000 * 19.5).toISOString(),
          carbs: 50,
          description: "Jantar Leve",
          protein: 25,
          fat: 8,
          fiber: 40,
          calories: 300,
        },
      ]);

      setLoading(false);
    }, 800);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [period, specificDate]);

  const stats = useMemo<ClinicalStats | null>(() => {
    if (!rawData.length) return null;

    const values = rawData.map((d) => d.value);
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
      totalInsulinAvg: 24,
      basalBolusRatio: "40/60",
      avgCarbs: 180,
    };
  }, [rawData]);

  const chartData = useMemo<ChartDataPoint[]>(() => {
    if (!rawData.length) return [];

    if (["30D", "90D", "180D", "365D"].includes(period)) {
      const dailyMap = new Map<string, number[]>();

      rawData.forEach((d) => {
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

    return rawData.map((d) => {
      const insulinEvent = insulinData.find(
        (i) =>
          Math.abs(
            differenceInMinutes(new Date(i.timestamp), new Date(d.timestamp))
          ) < 10
      );

      const mealEvent = mealData.find(
        (m) =>
          Math.abs(
            differenceInMinutes(new Date(m.timestamp), new Date(d.timestamp))
          ) < 10
      );

      return {
        timestamp: new Date(d.timestamp).getTime(),
        glucose: d.value,
        glucoseSource: d.source,
        isHigh: d.value > 180,
        isLow: d.value < 70,
        insulin: insulinEvent?.units,
        carbs: mealEvent?.carbs,
      };
    });
  }, [rawData, insulinData, mealData, period]);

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
