import type { Food } from "@features/register-meal/@types";
import { supabase } from "@shared/services/supabase";
import type { RegisterMealDTO } from "./@types";

export async function searchFoods(query: string): Promise<Food[]> {
  let builder = supabase.from("foods").select("*");

  if (query.trim()) {
    builder = builder.ilike("name", `%${query}%`);
  }

  const { data, error } = await builder;
  if (error) {
    console.error("Erro ao buscar alimentos:", error);
    return [];
  }

  return data.map((item) => ({
    id: item.id,
    name: item.name,
    image: item.image_url,
    unit: item.unit,
    caloriesPerUnit: Number(item.calories),
    carbsPerUnit: Number(item.carbs),
    proteinPerUnit: Number(item.protein),
    fatPerUnit: Number(item.fat),
    fiberPerUnit: Number(item.fiber),
  }));
}

export async function saveMeal(data: RegisterMealDTO) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Usuário não autenticado");

  if (data.items.length === 0) return;

  const rows = data.items.map(item => ({
    user_id: user.id,
    food_name: item.name,
    quantity: item.quantity,
    unit: item.unit,
    total_calories: item.totalCalories,
    total_carbs: item.totalCarbs,
    total_protein: item.totalProtein,
    total_fat: item.totalFat,
    total_fiber: item.totalFiber
  }));

  const { error } = await supabase.from("meal_records").insert(rows);

  if (error) throw error;
}