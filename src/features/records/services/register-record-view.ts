import { supabase } from "@shared/services/supabase";

/** Counts for the "Analista de Dados" achievement. The database sets the time of the visit. */
export async function registerRecordView(userId: string) {
  const { error } = await supabase.from("record_views").insert({ user_id: userId });
  if (error) console.error("Erro ao registrar a visita ao prontuário:", error);
}
