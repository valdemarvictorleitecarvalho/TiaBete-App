import { supabase } from "@shared/services/supabase";
import type { SaveGlucoseDTO, Glucose } from "./@types";

export async function saveGlucose(data: SaveGlucoseDTO) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Usuário não autenticado");
  }

  const { error } = await supabase.from("user_glucose").insert({
    user_id: user.id,
    value: data.value,
    measured_at: data.measuredAt ?? new Date().toISOString(),
  });

  if (error) throw error;
}

export async function getMyGlucose(): Promise<Glucose[]> {
  const { data, error } = await supabase
    .from("user_glucose")
    .select("*")
    .order("measured_at", { ascending: false });

  if (error) throw error;
  return data;
}
