import { useEffect, useState, useCallback } from "react";
import { supabase } from "@shared/services/supabase"; 
import { getMySensor } from "@shared/services/onboarding/sensor/sensor.service";
import { getMyGlucose } from "@shared/services/onboarding/glucose/glucose.service";
import { getMyGoals } from "@shared/services/onboarding/goals/goals.service";
import { getSmartRecipes } from "@shared/services/recipes/recipe.service"; 
import { useAuth } from "@shared/hooks/use-auth";
import type { HomeGlucose } from "./@types";
import { parseSensorTimestamp } from "../domain/describe-reading";
import type { GlucoseStatus } from "../components/glucose-card/@types";
import type { Recipe } from "@shared/@types";

const CACHE_KEY_GLUCOSE = "@tiabete:last_glucose";
const CACHE_KEY_STATUS = "@tiabete:last_status";
const CACHE_KEY_RECIPES = "@tiabete:smart_recipes"; 
const CACHE_KEY_LAST_FETCH = "@tiabete:last_sensor_fetch_time"; 

const CACHE_KEY_OWNER = "@tiabete:cache_owner";

const SENSOR_COOLDOWN = 1000 * 60 * 5; 

/** The cache holds health data, so it is only reused by the account that wrote it. */
function claimCache(userId: string) {
  if (localStorage.getItem(CACHE_KEY_OWNER) === userId) return false;
  [CACHE_KEY_GLUCOSE, CACHE_KEY_STATUS, CACHE_KEY_RECIPES, CACHE_KEY_LAST_FETCH].forEach((key) => localStorage.removeItem(key));
  localStorage.setItem(CACHE_KEY_OWNER, userId);
  return true;
}

export function useHomeData() {
  const { user } = useAuth();
  // Runs before the states below read the cache.
  useState(() => user && claimCache(user.id));

  const [glucose, setGlucose] = useState<HomeGlucose | null>(() => {
    const cached = localStorage.getItem(CACHE_KEY_GLUCOSE);
    try {
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const [status, setStatus] = useState<GlucoseStatus>(() => {
    const cached = localStorage.getItem(CACHE_KEY_STATUS);
    return cached ? (cached as GlucoseStatus) : "normal";
  });

  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    const cached = localStorage.getItem(CACHE_KEY_RECIPES);
    try {
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (force = false) => {
    if (!user) return;
    // The states may have been filled before the user was known.
    if (claimCache(user.id)) {
      setGlucose(null);
      setStatus("normal");
      setRecipes([]);
    }

    const now = Date.now();
    const lastFetch = Number(localStorage.getItem(CACHE_KEY_LAST_FETCH) || 0);
    const hasCachedData = !!localStorage.getItem(CACHE_KEY_GLUCOSE);

    if (!force && hasCachedData && (now - lastFetch < SENSOR_COOLDOWN)) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const fetchGlucoseData = async () => {
        const goalsData = await getMyGoals();
        const minGoal = goalsData?.min_glucose ?? 70;
        const maxGoal = goalsData?.max_glucose ?? 180;

        let currentGlucoseValue: number | null = null;
        let currentSource: "sensor" | "manual" = "manual";
        let measuredAt: string | undefined;

        try {
            const sensor = await getMySensor();
            
            if (sensor?.email && sensor?.password) {
                const { data, error } = await supabase.functions.invoke('libre-reader', {
                    body: { 
                        email: sensor.email, 
                        password: sensor.password,
                        region: sensor.region || "ae" 
                    },
                    method: 'POST',
                });

                if (error) {
                    console.error("Erro na Edge Function:", error);
                } else if (data && typeof data.value === 'number') {
                    console.log("Valor encontrado no Sensor:", data.value);
                    currentGlucoseValue = data.value;
                    currentSource = "sensor";
                    measuredAt = parseSensorTimestamp(data.date);
                }
            }
        } catch (err) {
            console.error("Erro ao processar sensor:", err);
        }

        if (currentGlucoseValue === null) {
          const manual = await getMyGlucose();

          if (manual && manual.length > 0) {
            currentGlucoseValue = manual[0].value;
            currentSource = "manual";
            measuredAt = manual[0].measured_at;
          }
        }

        if (currentGlucoseValue === null) {
           console.log("Nenhum dado de glicose encontrado (nem sensor, nem manual).");
        } else {
          const newGlucose: HomeGlucose = {
            value: currentGlucoseValue,
            source: currentSource,
            measuredAt,
          };

          let newStatus: GlucoseStatus = "normal";
          if (currentGlucoseValue < minGoal) newStatus = "low";
          else if (currentGlucoseValue > maxGoal) newStatus = "high";

          setGlucose(newGlucose);
          setStatus(newStatus);

          localStorage.setItem(CACHE_KEY_GLUCOSE, JSON.stringify(newGlucose));
          localStorage.setItem(CACHE_KEY_STATUS, newStatus);
          localStorage.setItem(CACHE_KEY_LAST_FETCH, now.toString());
        }
      };

      const fetchRecipesData = async () => {
        try {
            const smartRecipes = await getSmartRecipes();
            if (smartRecipes) {
              setRecipes(smartRecipes);
              localStorage.setItem(CACHE_KEY_RECIPES, JSON.stringify(smartRecipes));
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
    fetchData(false);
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