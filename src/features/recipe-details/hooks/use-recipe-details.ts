import { useEffect, useMemo, useState } from "react";
import { getRecipeDetails } from "@shared/services/recipes/recipe.service";
import type { Recipe } from "@shared/@types";

/** A recipe changes rarely, but a correction to it has to reach the user within a day. */
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

const recipeCacheKey = (id: string) =>
  `@tiabete:recipe_details:${id}`;

/** An unreadable entry, or one in an older shape, counts as no cache. */
function readCache(id: string) {
  try {
    const entry = JSON.parse(localStorage.getItem(recipeCacheKey(id)) ?? "null");
    if (!entry?.recipe) return null;

    return {
      recipe: entry.recipe as Recipe,
      fresh: Date.now() - entry.savedAt < CACHE_TTL_MS,
    };
  } catch {
    return null;
  }
}

function writeCache(id: string, recipe: Recipe) {
  try {
    localStorage.setItem(
      recipeCacheKey(id),
      JSON.stringify({ savedAt: Date.now(), recipe })
    );
  } catch {
    // A full storage only costs the next visit a request.
  }
}

/**
 * A recipe from localStorage for up to a day, otherwise from the database. An older copy is
 * still returned when it cannot be refreshed, so that it stays readable offline.
 * `recipe` is null with `loading` false when there is nothing to show.
 */
export function useRecipeDetails(id?: string) {
  const cached = useMemo(() => (id ? readCache(id) : null), [id]);

  // Tagged with its id so that the answer for one recipe is never shown for another.
  const [result, setResult] = useState<{ id: string; recipe: Recipe | null } | null>(null);
  const fetched = result && result.id === id ? result : null;

  useEffect(() => {
    if (!id || cached?.fresh) return;

    let cancelled = false;
    const settle = (recipe: Recipe | null) => {
      if (!cancelled) setResult({ id, recipe: recipe ?? cached?.recipe ?? null });
    };

    getRecipeDetails(id)
      .then((data) => {
        if (data && !cancelled) writeCache(id, data);
        settle(data);
      })
      .catch(() => settle(null));

    return () => {
      cancelled = true;
    };
  }, [id, cached]);

  return {
    recipe: cached?.fresh ? cached.recipe : fetched?.recipe ?? null,
    loading: !!id && !cached?.fresh && !fetched,
  };
}
