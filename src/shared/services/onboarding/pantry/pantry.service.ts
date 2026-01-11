import { supabase } from "@shared/services/supabase";
import type { SavePantryDTO } from "./@types";

export async function savePantry(data: SavePantryDTO) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Usuário não autenticado");
  }

  const { error: deleteError } = await supabase
    .from("user_pantry")
    .delete()
    .eq("user_id", user.id);

  if (deleteError) throw deleteError;

  if (data.items.length === 0) return;

  const rows = data.items.map((item) => ({
    user_id: user.id,
    item,
  }));

  const { error: insertError } = await supabase
    .from("user_pantry")
    .insert(rows);

  if (insertError) throw insertError;
}

export async function getMyPantry() {
  const { data, error } = await supabase
    .from("user_pantry")
    .select("item");

  if (error) throw error;

  return data.map((row) => row.item);
}
