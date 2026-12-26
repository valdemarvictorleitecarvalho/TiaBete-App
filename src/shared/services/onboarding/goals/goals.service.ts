import { forgetHomeReading } from "@shared/services/home-reading-cache";
import { requireUser } from "@shared/services/require-user";
import { supabase } from "@shared/services/supabase";
import type { SaveGoalsDTO } from "./@types";

/**
 * Replaces the user's target range and drops the cached home reading, whose status depends on it.
 *
 * @throws when unauthenticated or when the write fails.
 */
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

/** The user's target range, or `null` if none was saved. */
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
