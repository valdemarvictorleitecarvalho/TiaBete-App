import { requireUser } from "@shared/services/require-user";
import { supabase } from "@shared/services/supabase";
import type { SavePantryDTO } from "./@types";

/**
 * Replaces the whole pantry: items left out are removed.
 *
 * @throws when unauthenticated or when the RPC fails.
 */
export async function savePantry(data: SavePantryDTO) {
  await requireUser();

  const { error } = await supabase.rpc("save_pantry", { items: data.items });

  if (error) throw error;
}

/** Ids of the items in the user's pantry. */
export async function getMyPantry() {
  const { data, error } = await supabase
    .from("user_pantry")
    .select("item");

  if (error) throw error;

  return data.map((row) => row.item);
}
