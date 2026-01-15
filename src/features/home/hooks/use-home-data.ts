import { useEffect, useState } from "react";
import { getMySensor } from "@shared/services/onboarding/sensor/sensor.service";
import { getMyGlucose } from "@shared/services/onboarding/glucose/glucose.service";
import { getMyGoals } from "@shared/services/onboarding/goals/goals.service";
import { getSmartRecipes } from "@shared/services/recipes/recipe.service"; 
import { useAuth } from "@shared/hooks/use-auth";
import type { HomeGlucose } from "./@types";
import type { GlucoseStatus } from "../components/glucose-card/@types";
import type { Recipe } from "@shared/@types";

const CACHE_KEY_GLUCOSE = "@tiabete:last_glucose";
const CACHE_KEY_STATUS = "@tiabete:last_status";
const CACHE_KEY_RECIPES = "@tiabete:smart_recipes"; 

export function useHomeData() {
  const { user } = useAuth();

  const [glucose, setGlucose] = useState<HomeGlucose | null>(() => {
    const cached = localStorage.getItem(CACHE_KEY_GLUCOSE);
    return cached ? JSON.parse(cached) : null;
  });

  const [status, setStatus] = useState<GlucoseStatus>(() => {
    const cached = localStorage.getItem(CACHE_KEY_STATUS);
    return cached ? (cached as GlucoseStatus) : "normal";
  });

  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    const cached = localStorage.getItem(CACHE_KEY_RECIPES);
    return cached ? JSON.parse(cached) : [];
  });

  const [loading, setLoading] = useState(!glucose || recipes.length === 0);

  useEffect(() => {
    async function load() {
      if (!user) return;

      if (!glucose && recipes.length === 0) setLoading(true);

      try {
        // --- TAREFA A: Glicemia e Metas ---
        const fetchGlucoseData = async () => {
          const goalsData = await getMyGoals();
          const minGoal = goalsData?.min_glucose ?? 70;
          const maxGoal = goalsData?.max_glucose ?? 180;

          let currentGlucoseValue: number | null = null;
          let currentSource: "sensor" | "manual" = "manual";

          const sensor = await getMySensor();

          if (sensor?.email && sensor?.password) {
            // Mock ou chamada de API futura
            currentGlucoseValue = 120;
            currentSource = "sensor";
          } else {
            const manual = await getMyGlucose();
            if (manual.length > 0) {
              currentGlucoseValue = manual[0].value;
            }
          }

          if (currentGlucoseValue !== null) {
            const newGlucose: HomeGlucose = {
              value: currentGlucoseValue,
              source: currentSource,
            };

            let newStatus: GlucoseStatus = "normal";
            if (currentGlucoseValue < minGoal) newStatus = "low";
            else if (currentGlucoseValue > maxGoal) newStatus = "high";

            setGlucose(newGlucose);
            setStatus(newStatus);

            localStorage.setItem(CACHE_KEY_GLUCOSE, JSON.stringify(newGlucose));
            localStorage.setItem(CACHE_KEY_STATUS, newStatus);
          }
        };

        // --- TAREFA B: Receitas Inteligentes (NOVO) ---
        const fetchRecipesData = async () => {
          console.log("Iniciando busca de receitas...");
          
          const smartRecipes = await getSmartRecipes();
          
          console.log("Receitas retornadas do Supabase:", smartRecipes);
          
          if (smartRecipes) {
            setRecipes(smartRecipes);
            localStorage.setItem(CACHE_KEY_RECIPES, JSON.stringify(smartRecipes));
          }
        };

        await Promise.allSettled([
            fetchGlucoseData(), 
            fetchRecipesData()
        ]);

      } catch (error) {
        console.error("Erro ao carregar dados da home:", error);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user, glucose, recipes.length]); 

  const fullName = user?.user_metadata?.name ?? "";
  const firstName = fullName.trim().split(" ")[0];

  return {
    loading,
    userName: firstName,
    glucose,
    status,
    recipes, 
  };
}