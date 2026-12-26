import { supabase } from "@shared/services/supabase";
import type { RegisterInsulinDTO } from "./@types";

export async function registerInsulin(data: RegisterInsulinDTO) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error("Usuário não autenticado");

  const { error } = await supabase.from("insulin_records").insert({
    user_id: user.id,
    units: data.units,
    type: data.type,
    reason: data.reason,
    applied_at: data.date.toISOString(),
  });

  if (error) throw error;
}