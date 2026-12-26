import { supabase } from "@shared/services/supabase";
import type { InsulinReason, InsulinType, MealEntry, RecordRange, Records } from "../@types";

const PAGE_SIZE = 1000;

type GlucoseRow = { id: string; value: number; measured_at: string };
type InsulinRow = { id: string; units: number; type: InsulinType; reason: InsulinReason; applied_at: string };
type MealItemRow = {
  food_name: string;
  portion_label: string;
  grams: number;
  total_calories: number;
  total_carbs: number;
  total_protein: number;
  total_fat: number;
  total_fiber: number;
};
type MealRow = { id: string; eaten_at: string; meal_items: MealItemRow[] };

type Page<Row> = PromiseLike<{ data: Row[] | null; error: unknown }>;

/**
 * The API cuts every answer at its row limit without saying so. The limit is a server setting,
 * so only an empty page proves that nothing is left.
 */
async function readAll<Row>(readPage: (first: number, last: number) => Page<Row>): Promise<Row[]> {
  const rows: Row[] = [];

  for (;;) {
    const { data, error } = await readPage(rows.length, rows.length + PAGE_SIZE - 1);
    if (error) throw error;
    if (!data?.length) return rows;
    rows.push(...data);
  }
}

function toMeal({ id, eaten_at, meal_items }: MealRow): MealEntry {
  // Rounded to the one decimal the columns store, so sums do not show float noise.
  const total = (column: keyof MealItemRow) =>
    Math.round(meal_items.reduce((sum, item) => sum + Number(item[column]), 0) * 10) / 10;

  return {
    id,
    timestamp: eaten_at,
    description: meal_items.map((item) => item.food_name).join(", "),
    carbs: total("total_carbs"),
    protein: total("total_protein"),
    fat: total("total_fat"),
    fiber: total("total_fiber"),
    calories: total("total_calories"),
    foods: meal_items.map(({ food_name, grams, portion_label }) => ({
      food_name,
      grams: Number(grams),
      portion_label,
    })),
  };
}

/**
 * What the signed-in user recorded in the range, both ends included, oldest first.
 * Row level security limits the rows to their own.
 * Throws the API error if any of the three reads fails.
 */
export async function getRecords({ start, end }: RecordRange): Promise<Records> {
  const from = start.toISOString();
  const to = end.toISOString();

  // Pages are only stable with a total order, hence the id as a tie-breaker.
  const [glucose, insulin, meals] = await Promise.all([
    readAll<GlucoseRow>((first, last) =>
      supabase
        .from("user_glucose")
        .select("id, value, measured_at")
        .gte("measured_at", from)
        .lte("measured_at", to)
        .order("measured_at")
        .order("id")
        .range(first, last)
    ),
    readAll<InsulinRow>((first, last) =>
      supabase
        .from("insulin_records")
        .select("id, units, type, reason, applied_at")
        .gte("applied_at", from)
        .lte("applied_at", to)
        .order("applied_at")
        .order("id")
        .range(first, last)
    ),
    readAll<MealRow>((first, last) =>
      supabase
        .from("meals")
        .select(
          "id, eaten_at, meal_items (food_name, portion_label, grams, total_calories, total_carbs, total_protein, total_fat, total_fiber)"
        )
        .gte("eaten_at", from)
        .lte("eaten_at", to)
        .order("eaten_at")
        .order("id")
        .range(first, last)
    ),
  ]);

  return {
    // Only typed readings are stored: sensor readings are shown on Home and not saved.
    glucose: glucose.map(({ id, value, measured_at }) => ({
      id,
      value,
      timestamp: measured_at,
      source: "manual" as const,
    })),
    insulin: insulin.map(({ id, units, type, reason, applied_at }) => ({
      id,
      units: Number(units),
      type,
      reason,
      timestamp: applied_at,
    })),
    meals: meals.map(toMeal),
  };
}
