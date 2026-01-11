import { supabase } from "@shared/services/supabase";
import type { SaveSensorDTO } from "./@types";

export async function saveSensor(data: SaveSensorDTO) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Usuário não autenticado");
  }

  const { error } = await supabase.from("user_sensor").upsert({
    user_id: user.id,
    email: data.email ?? null,
    password: data.password ?? null,
  });

  if (error) throw error;
}


export async function getMySensor() {
  const { data, error } = await supabase
    .from("user_sensor")
    .select("*")
    .single();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  return data;
}
