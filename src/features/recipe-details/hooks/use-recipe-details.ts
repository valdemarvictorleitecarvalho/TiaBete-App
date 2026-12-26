import { useEffect, useState } from "react";
import { getRecipeDetails } from "@shared/services/recipes/recipe.service";
import type { Recipe } from "@shared/@types";

const recipeCacheKey = (id: string) =>
  `@tiabete:recipe_details:${id}`;

/**
 * A recipe from localStorage or, failing that, from the database, then cached without expiry.
 * `loading` stays true while there is no recipe, including after a failure or a miss.
 */
export function useRecipeDetails(id?: string) {
  const [recipe, setRecipe] = useState<Recipe | null>(() => {
    if (!id) return null;
    const cached = localStorage.getItem(recipeCacheKey(id));
    return cached ? JSON.parse(cached) : null;
  });

  const [error, setError] = useState<unknown>(null);

  const loading = !!id && !recipe;

  useEffect(() => {
    if (!id || recipe) return;

    let cancelled = false;

    getRecipeDetails(id)
      .then((data) => {
        if (!data || cancelled) return;

        setRecipe(data);
        localStorage.setItem(
          recipeCacheKey(id),
          JSON.stringify(data)
        );
      })
      .catch((err) => {
        if (!cancelled) setError(err);
      });

    return () => {
      cancelled = true;
    };
  }, [id, recipe]);

  return {
    recipe,
    loading,
    error,
  };
}
