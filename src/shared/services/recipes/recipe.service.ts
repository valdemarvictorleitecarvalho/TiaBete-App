import type { Recipe } from "@shared/@types";
import { supabase } from "@shared/services/supabase";
import type { RecipeIngredientRow, SmartRecipeRow } from "./@types";

const toNullableNumber = (value: number | string | null) =>
  value === null ? null : Number(value);

/**
 * Recipes sharing at least one ingredient with the user's pantry, best match first.
 * Never throws: a failure is logged and returns an empty list.
 */
export async function getSmartRecipes(): Promise<Recipe[]> {
  const { data, error } = await supabase.rpc("get_smart_recipes");

  if (error || !data) {
    console.error("Erro ao buscar receitas inteligentes:", error);
    return [];
  }

  const rows = data as SmartRecipeRow[];

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    image: r.image_url,
    calories: Number(r.calories),
    carbs: Number(r.carbs),
    protein: Number(r.protein),
    fat: toNullableNumber(r.fat),
    fiber: toNullableNumber(r.fiber),
    matchPercentage: Math.round(r.match_percentage),
  }));
}

/**
 * Recipe with its ingredients and preparation, or `null` if it is missing or the query fails.
 * `matchPercentage` is not computed here and is always 0.
 */
export async function getRecipeDetails(
  id: string
): Promise<Recipe | null> {
  const { data: recipe, error } = await supabase
    .from("recipes")
    .select(
      `
        *,
        recipe_ingredients (
          name,
          quantity,
          section
        )
      `
    )
    .eq("id", id)
    .order("position", { referencedTable: "recipe_ingredients" })
    .single();

  if (error || !recipe) return null;

  const ingredientsGrouped: Record<string, string[]> = {};

  (recipe.recipe_ingredients as RecipeIngredientRow[]).forEach(
    (item) => {
      const section = item.section ?? "Principal";

      if (!ingredientsGrouped[section]) {
        ingredientsGrouped[section] = [];
      }

      ingredientsGrouped[section].push(
        `${item.quantity} ${item.name}`
      );
    }
  );

  return {
    id: recipe.id,
    title: recipe.title,
    description: recipe.description,
    image: recipe.image_url,
    calories: Number(recipe.calories),
    carbs: Number(recipe.carbs),
    protein: Number(recipe.protein),
    fat: toNullableNumber(recipe.fat),
    fiber: toNullableNumber(recipe.fiber),
    matchPercentage: 0,
    preparation: recipe.preparation,
    ingredients: ingredientsGrouped,
  };
}