import { supabase } from "@shared/services/supabase";

/**
 * Records one visit, counted for the "Analista de Dados" achievement. The database sets its time.
 * Never throws: a failure is only logged.
 */
export async function registerRecordView(userId: string) {
  const { error } = await supabase.from("record_views").insert({ user_id: userId });
  if (error) console.error("Erro ao registrar a visita ao prontuário:", error);
}
