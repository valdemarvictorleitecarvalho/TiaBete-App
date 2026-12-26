import { eachMinuteOfInterval } from "date-fns";
import type { GlucoseEntry, RecordRange, Records } from "../@types";

/** Made-up readings, doses and meals. Only `getRecords` may use this. */
export function generateSampleRecords({ start, end }: RecordRange): Records {
  const points: GlucoseEntry[] = [];
  const intervals = eachMinuteOfInterval(
    { start, end },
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

  return {
    glucose: points,
    insulin: [
      {
        id: "i1",
        timestamp: new Date(start.getTime() + 3600000 * 8).toISOString(),
        units: 6,
        type: "rapid",
        reason: "meal",
      },
      {
        id: "i2",
        timestamp: new Date(start.getTime() + 3600000 * 12.5).toISOString(),
        units: 8,
        type: "mixed",
        reason: "meal",
      },
      {
        id: "i3",
        timestamp: new Date(start.getTime() + 3600000 * 19).toISOString(),
        units: 12,
        type: "rapid",
        reason: "meal",
      },
      {
        id: "i4",
        timestamp: new Date(start.getTime() + 3600000 * 22).toISOString(),
        units: 3,
        type: "rapid",
        reason: "correction",
      },
    ],
    meals: [
      {
        id: "m1",
        timestamp: new Date(start.getTime() + 3600000 * 8.2).toISOString(),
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
        timestamp: new Date(start.getTime() + 3600000 * 13.2).toISOString(),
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
        timestamp: new Date(start.getTime() + 3600000 * 19.5).toISOString(),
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
    ],
  };
}
