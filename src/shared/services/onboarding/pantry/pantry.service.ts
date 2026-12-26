import { requireUser } from "@shared/services/require-user";
import { supabase } from "@shared/services/supabase";
import type { SavePantryDTO } from "./@types";

export async function savePantry(data: SavePantryDTO) {
  await requireUser();

  const { error } = await supabase.rpc("save_pantry", { items: data.items });

  if (error) throw error;
}

export async function getMyPantry() {
  const { data, error } = await supabase
    .from("user_pantry")
    .select("item");

  if (error) throw error;

  return data.map((row) => row.item);
}
