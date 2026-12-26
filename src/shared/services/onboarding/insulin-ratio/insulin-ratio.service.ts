import { requireUser } from "@shared/services/require-user";
import { supabase } from "@shared/services/supabase";
import type { SaveInsulinRatioDTO } from "./@types";

export async function saveInsulinRatio(data: SaveInsulinRatioDTO) {
  const user = await requireUser();

  const { error } = await supabase
    .from("user_insulin_ratio")
    .upsert(
      {
        user_id: user.id,
        custom_by_time: data.customByTime,
        ratios: data.ratios,
        updated_at: new Date().toISOString(), 
      },
      { 
        onConflict: 'user_id' 
      }
    );

  if (error) throw error;
}

export async function getMyInsulinRatio() {
  const { data, error } = await supabase
    .from("user_insulin_ratio")
    .select("*")
    .single();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  return data;
}