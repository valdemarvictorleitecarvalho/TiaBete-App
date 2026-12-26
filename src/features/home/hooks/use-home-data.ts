import { useEffect, useState, useCallback } from "react";
import { getMyGoals } from "@shared/services/onboarding/goals/goals.service";
import { getSmartRecipes } from "@shared/services/recipes/recipe.service"; 
import { useAuth } from "@shared/hooks/use-auth";
import type { GlucoseStatus, HomeGlucose } from "../@types";
import { resolveGlucoseStatus } from "../domain/resolve-glucose-status";
import { fetchCurrentGlucose } from "../services/fetch-current-glucose";
import { homeCache } from "../services/home-cache";
import type { Recipe } from "@shared/@types";

/**
 * Data of the Home screen. Shows the cache first; while the cached reading is fresh nothing
 * is fetched, recipes included. `refresh` skips that cooldown.
 */
export function useHomeData() {
  const { user } = useAuth();
  // Runs before the states below read the cache.
  useState(() => user && homeCache.claim(user.id));

  const [glucose, setGlucose] = useState<HomeGlucose | null>(homeCache.readGlucose);
  const [status, setStatus] = useState<GlucoseStatus>(homeCache.readStatus);
  const [recipes, setRecipes] = useState<Recipe[]>(homeCache.readRecipes);

  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (force = false) => {
    if (!user) return;
    // The states may have been filled before the user was known.
    if (homeCache.claim(user.id)) {
      setGlucose(null);
      setStatus("normal");
      setRecipes([]);
    }

    const now = Date.now();

    if (!force && homeCache.hasFreshGlucose(now)) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const fetchGlucoseData = async () => {
        const goals = await getMyGoals();
        const reading = await fetchCurrentGlucose();

        if (!reading) {
          console.log("Nenhum dado de glicose encontrado (nem sensor, nem manual).");
          return;
        }

        const newStatus = resolveGlucoseStatus(reading.value, goals);

        setGlucose(reading);
        setStatus(newStatus);
        homeCache.saveGlucose(reading, newStatus, now);
      };

      const fetchRecipesData = async () => {
        try {
            const smartRecipes = await getSmartRecipes();
            if (smartRecipes) {
              setRecipes(smartRecipes);
              homeCache.saveRecipes(smartRecipes);
            }
        } catch (e) {
            console.error("Erro ao buscar receitas", e);
        }
      };

      await Promise.allSettled([fetchGlucoseData(), fetchRecipesData()]);

    } catch (error) {
      console.error("Erro fatal ao carregar dados da home:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void fetchData(false);
  }, [fetchData]); 

  const fullName = user?.user_metadata?.name ?? "";
  const firstName = fullName.trim().split(" ")[0];
  const avatarUrl = user?.user_metadata?.avatar_url || null;

  return {
    loading,
    userName: firstName,
    avatarUrl,
    glucose, 
    status,
    recipes,
    refresh: () => fetchData(true) 
  };
}