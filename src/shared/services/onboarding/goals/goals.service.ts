import { supabase } from "@shared/services/supabase";
import type { SaveGoalsDTO } from "./@types";

export async function saveGoals(data: SaveGoalsDTO) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Usuário não autenticado");
  }

  const { error } = await supabase.from("user_goals").upsert({
    user_id: user.id,
    min_glucose: data.min,
    max_glucose: data.max,
  });

  if (error) throw error;
}

export async function getMyGoals() {
  const { data, error } = await supabase
    .from("user_goals")
    .select("*")
    .single();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  return data;
}
