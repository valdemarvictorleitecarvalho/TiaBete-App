import { requireUser } from "@shared/services/require-user";
import { supabase } from "@shared/services/supabase";
import type { SaveSensorDTO } from "./@types";

export async function saveSensor(data: SaveSensorDTO) {
  await requireUser();

  // The function encrypts the password. It is never written or read by the app itself.
  const { error } = await supabase.functions.invoke("libre-reader", {
    body: { action: "save", email: data.email, password: data.password },
  });

  if (error) throw error;
}


export async function getMySensor() {
  const { data, error } = await supabase
    .from("user_sensor")
    .select("email")
    .single();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  return data;
}
