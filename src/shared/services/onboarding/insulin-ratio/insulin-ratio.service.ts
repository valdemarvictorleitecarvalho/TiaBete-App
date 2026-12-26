import { InsulinRatioMeals } from "@shared/components/insulin-ratio-general-form/@constants";
import { requireUser } from "@shared/services/require-user";
import { supabase } from "@shared/services/supabase";
import type { InsulinRatioByTime, SaveInsulinRatioDTO } from "./@types";

/** Matched by label, never by position: a ratio in the wrong meal would mislead a dose. */
const MEAL_COLUMNS = new Map([
  ["Café da Manhã", "breakfast_ratio"],
  ["Almoço", "lunch_ratio"],
  ["Jantar", "dinner_ratio"],
  ["Ceia", "supper_ratio"],
] as const);

type MealColumn = "breakfast_ratio" | "lunch_ratio" | "dinner_ratio" | "supper_ratio";

type InsulinRatioRow = Record<"single_ratio" | MealColumn, number | null> & {
  custom_by_time: boolean;
};

function columnOf(label: string): MealColumn {
  const column = (MEAL_COLUMNS as Map<string, MealColumn>).get(label);
  if (!column) throw new Error(`Refeição sem coluna de razão: ${label}`);
  return column;
}

/**
 * Parses grams of carbohydrate per insulin unit; accepts comma or dot.
 * Empty or "0" means not informed (`null`).
 *
 * @throws on any other invalid input.
 */
function toGrams(text: string): number | null {
  const value = text.trim();
  if (value === "" || value === "0") return null;

  // The column holds one decimal place: more digits would be silently rounded.
  const grams = Number(value.replace(",", "."));
  if (!/^\d{1,3}([.,]\d)?$/.test(value) || grams === 0) {
    throw new Error("Razão de insulina inválida");
  }
  return grams;
}

const toText = (grams: number | null | undefined) => String(grams ?? "");

function toColumns({ customByTime, ratios }: SaveInsulinRatioDTO) {
  // Every column is written, so the values of the other mode do not survive the upsert.
  const columns: Record<"single_ratio" | MealColumn, number | null> = {
    single_ratio: null,
    breakfast_ratio: null,
    lunch_ratio: null,
    dinner_ratio: null,
    supper_ratio: null,
  };

  if (Array.isArray(ratios)) {
    for (const { label, value } of ratios) columns[columnOf(label)] = toGrams(value);
  } else {
    columns.single_ratio = toGrams(ratios.value);
  }

  return { custom_by_time: customByTime, ...columns };
}

/**
 * Creates or replaces the user's insulin-to-carbohydrate ratio.
 *
 * @throws when unauthenticated, on an invalid ratio or unknown meal label, or when the write fails.
 */
export async function saveInsulinRatio(data: SaveInsulinRatioDTO) {
  const user = await requireUser();
  const columns = toColumns(data);

  const { error } = await supabase
    .from("user_insulin_ratio")
    .upsert(
      { user_id: user.id, ...columns },
      { 
        onConflict: 'user_id' 
      }
    );

  if (error) throw error;
}

/** The stored ratio in form shape (empty string = not informed), or `null` if never saved. */
export async function getMyInsulinRatio(): Promise<SaveInsulinRatioDTO | null> {
  const { data, error } = await supabase
    .from("user_insulin_ratio")
    .select("*")
    .single();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  if (!data) return null;

  const row = data as InsulinRatioRow;
  const ratios: InsulinRatioByTime[] | { value: string } = row.custom_by_time
    ? InsulinRatioMeals.map(({ label }) => ({ label, value: toText(row[columnOf(label)]) }))
    : { value: toText(row.single_ratio) };

  return { customByTime: row.custom_by_time, ratios };
}
