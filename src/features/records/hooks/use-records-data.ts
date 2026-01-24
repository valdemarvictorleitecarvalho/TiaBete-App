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
        const minute = date.getMinutes();
        
        let base = 110; 
        if (hour >= 6 && hour < 9) {
           base = 180 + Math.random() * 20; 
        }
        
        if (hour >= 9 && hour < 11) {
            base = 130 + Math.random() * 15;
        }

        if (hour === 11) {
            base = 58 + Math.random() * 10; 
        }

        if (hour >= 12 && hour < 14) {
            base = 150 + Math.random() * 20;
        }

        if (hour >= 14 && hour < 18) {
            base = 115 + Math.random() * 15;
        }

        if (hour >= 18 && hour < 22) {
             if (hour === 18) base = 190;
             if (hour === 19) base = 240;
             if (hour >= 20) base = 275 + Math.random() * 15; 
        }

        if (hour >= 22) {
            base = 160 - (minute * 0.5); 
        }

        const noise = Math.random() * 10 - 5;
        const value = Math.round(base + noise);

        points.push({
          id: date.toISOString(),
          timestamp: date.toISOString(),
          value: Math.max(40, value), 
          source: Math.random() > 0.98 ? "manual" : "sensor",
        });
      });

      setRawData(points);

      setInsulinData([
        {
          id: "i1",
          timestamp: new Date(startDate.getTime() + 3600000 * 8).toISOString(), 
          units: 6,
          type: "rapid",
          reason: "meal",
        },
        {
          id: "i2",
          timestamp: new Date(startDate.getTime() + 3600000 * 12.5).toISOString(), 
          units: 8,
          type: "mixed",
          reason: "meal",
        },
        {
          id: "i3",
          timestamp: new Date(startDate.getTime() + 3600000 * 19).toISOString(), 
          units: 12, 
          type: "rapid",
          reason: "meal",
        },
        {
          id: "i4",
          timestamp: new Date(startDate.getTime() + 3600000 * 22).toISOString(), 
          units: 3,
          type: "rapid",
          reason: "correction",
        },
      ]);

      setMealData([
        {
          id: "m1",
          timestamp: new Date(startDate.getTime() + 3600000 * 8.2).toISOString(), 
          description: "Refeição", 
          calories: 228,
          carbs: 47, 
          protein: 12,
          fat: 15,
          fiber: 4,
          foods: [
            {
              food_name: "Arroz branco",
              grams: 150, 
              portion_label: "1.5 concha"
            },
            {
              food_name: "Ovo cozido",
              grams: 50, 
              portion_label: "1 unidade"
            },
            {
              food_name: "Abacate",
              grams: 60, 
              portion_label: "2 colheres de sopa"
            }
          ]
        },
        {
          id: "m2",
          timestamp: new Date(startDate.getTime() + 3600000 * 13.2).toISOString(), 
          description: "Refeição", 
          calories: 600,
          carbs: 86,
          protein: 45,
          fat: 22,
          fiber: 15,
          foods: [
            {
              food_name: "Arroz branco",
              grams: 200,
              portion_label: "2 conchas médias"
            },
            {
              food_name: "Feijão carioca",
              grams: 160,
              portion_label: "2 conchas"
            },
            {
              food_name: "Carne bovina",
              grams: 100,
              portion_label: "1 bife médio"
            },
            {
              food_name: "Abacate",
              grams: 100, 
              portion_label: "100g"
            }
          ]
        },
        {
          id: "m3",
          timestamp: new Date(startDate.getTime() + 3600000 * 19.5).toISOString(), 
          description: "Refeição",
          calories: 740,
          carbs: 117, 
          protein: 35,
          fat: 37, 
          fiber: 16, 
          foods: [
            {
              food_name: "Arroz branco",
              grams: 350, 
              portion_label: "3.5 conchas"
            },
            {
              food_name: "Carne bovina",
              grams: 100, 
              portion_label: "100g"
            },
            {
              food_name: "Abacate",
              grams: 220,
              portion_label: "200g"
            }
          ]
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
      totalInsulinAvg: 29, 
      basalBolusRatio: "45/55",
      avgCarbs: 235, 
    };
  }, [rawData]);

  const chartData = useMemo<ChartDataPoint[]>(() => {
    if (!rawData.length) return [];

    if (["30D"].includes(period)) {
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
          ) < 20
      );

      const mealEvent = mealData.find(
        (m) =>
          Math.abs(
            differenceInMinutes(new Date(m.timestamp), new Date(d.timestamp))
          ) < 20
      );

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