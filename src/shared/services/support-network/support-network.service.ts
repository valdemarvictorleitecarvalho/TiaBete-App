import type { SupportLocation } from "@features/support-network/@types";
import { supabase } from "@shared/services/supabase";

export async function getSupportLocations(query: string = ""): Promise<SupportLocation[]> {
  let builder = supabase
    .from("support_locations")
    .select("*");

  if (query.trim()) {
    builder = builder.or(`name.ilike.%${query}%,address.ilike.%${query}%`);
  }

  const { data, error } = await builder;

  if (error) {
    console.error("Erro ao buscar locais:", error);
    return [];
  }

  return data.map((item) => ({
    id: item.id,
    name: item.name,
    address: item.address,
    phone: item.phone ?? "Sem telefone",
    distance: item.display_distance ?? "--",
  }));
}