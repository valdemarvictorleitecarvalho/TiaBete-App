import type { Food } from "@features/register-meal/@types";
import { supabase } from "@shared/services/supabase";
import type { FoodPortionRow, RegisterMealDTO } from "./@types";
import { inferKind } from "@features/register-meal/utils";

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
    `);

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

export async function saveMeal(data: RegisterMealDTO) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Usuário não autenticado");

  const rows = data.items.map(item => {
    const portion = item.portions[item.selectedPortionIndex];

    return {
      user_id: user.id,
      food_name: item.name,
      grams: item.grams,                
      portion_label: portion.label,     
      total_calories: item.totalCalories,
      total_carbs: item.totalCarbs,
      total_protein: item.totalProtein,
      total_fat: item.totalFat,
      total_fiber: item.totalFiber,
    };
  });

  const { error } = await supabase
    .from("meal_records")
    .insert(rows);

  if (error) throw error;
}
