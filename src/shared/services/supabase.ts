import { createClient } from "@supabase/supabase-js";

/** Client with the publishable key: requests run as the signed-in user, under row level security. */
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
);
