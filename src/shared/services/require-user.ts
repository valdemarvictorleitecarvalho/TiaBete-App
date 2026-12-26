import { supabase } from "@shared/services/supabase";

/**
 * Asks the auth server for the current user, rather than trusting the stored session.
 *
 * @throws when there is no authenticated user.
 */
export async function requireUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Usuário não autenticado");
  }

  return user;
}
