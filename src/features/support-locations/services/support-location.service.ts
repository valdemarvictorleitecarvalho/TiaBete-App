import type { SupportLocation } from "@features/support-locations/@types";
import { supabase } from "@shared/services/supabase";
import { mapCategoryToType } from "./utils";

/**
 * Partners first, searching `name` and `address`. A query error is logged and returns an empty list,
 * so the caller cannot tell it from no results.
 */
export async function getSupportLocations(query: string = ""): Promise<SupportLocation[]> {
  let builder = supabase
    .from("support_locations_ranked")
    .select("*")
    .order("is_partner", { ascending: false })
    .order("coupon_code", { ascending: true })
    .order("distance_km", { ascending: true });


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
    isPartner: item.is_partner ?? false,
    coupon: item.coupon_code ?? undefined,
    type: mapCategoryToType(item.category),
  }));
}