import type { Food } from "@features/register-meal/@types";
import { supabase } from "@shared/services/supabase";
import type { FoodPortionRow, RegisterMealDTO } from "./@types";
import { inferKind } from "@features/register-meal/utils";

/**
 * Foods whose name contains `query` (all when blank), ignoring case, with their portions.
 * Never throws: on error it logs and returns an empty list.
 */
export async function searchFoods(query: string): Promise<Food[]> {
  let builder = supabase
    .from("foods")
    .select(`
      id,
      name,
      image_url,
      calories,
      carbs,
      protein,
      fat,
      fiber,
      food_portions (
        id,
        label,
        grams
      )
    `)
    .order("position", { referencedTable: "food_portions" });

  if (query.trim()) {
    builder = builder.ilike("name", `%${query}%`);
  }

  const { data, error } = await builder;
  if (error || !data) {
    console.error(error);
    return [];
  }

  return data.map(food => ({
    id: food.id,
    name: food.name,
    image_url: food.image_url,
    calories: Number(food.calories),
    carbs: Number(food.carbs),
    protein: Number(food.protein),
    fat: Number(food.fat),
    fiber: Number(food.fiber),

    portions: food.food_portions.map((p: FoodPortionRow) => ({
      id: p.id,
      label: p.label,
      grams: Number(p.grams),
      kind: inferKind(p.label), 
    })),
  }));
}

/**
 * Stores the meal with the portion and totals of each item as they are now.
 * Throws when there is no signed-in user or the database call fails.
 */
export async function saveMeal(data: RegisterMealDTO) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Usuário não autenticado");

  const items = data.items.map(item => {
    const portion = item.portions[item.selectedPortionIndex];

    return {
      food_id: item.id,
      food_name: item.name,
      portion_label: portion.label,
      grams: item.grams,
      total_calories: item.totalCalories,
      total_carbs: item.totalCarbs,
      total_protein: item.totalProtein,
      total_fat: item.totalFat,
      total_fiber: item.totalFiber,
    };
  });

  // The function takes the user from the session and stores the meal and its items together.
  const { error } = await supabase.rpc("register_meal", { items });

  if (error) throw error;
}
