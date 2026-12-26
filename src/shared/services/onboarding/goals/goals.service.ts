import { forgetHomeReading } from "@shared/services/home-reading-cache";
import { requireUser } from "@shared/services/require-user";
import { supabase } from "@shared/services/supabase";
import type { SaveGoalsDTO } from "./@types";

export async function saveGoals(data: SaveGoalsDTO) {
  const user = await requireUser();

  const { error } = await supabase.from("user_goals").upsert({
    user_id: user.id,
    min_glucose: data.min,
    max_glucose: data.max,
  });

  if (error) throw error;
  forgetHomeReading();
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
