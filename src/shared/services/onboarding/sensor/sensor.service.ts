import { forgetHomeReading } from "@shared/services/home-reading-cache";
import { requireUser } from "@shared/services/require-user";
import { supabase } from "@shared/services/supabase";
import type { SaveSensorDTO } from "./@types";

/**
 * Stores the LibreLinkUp credentials through the `libre-reader` Edge Function and drops the
 * cached home reading.
 *
 * @throws when unauthenticated or when the function fails.
 */
export async function saveSensor(data: SaveSensorDTO) {
  await requireUser();

  // The function encrypts the password. It is never written or read by the app itself.
  const { error } = await supabase.functions.invoke("libre-reader", {
    body: { action: "save", email: data.email, password: data.password },
  });

  if (error) throw error;
  forgetHomeReading();
}


/** Email of the linked LibreLinkUp account, or `null`. The password is never returned. */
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
