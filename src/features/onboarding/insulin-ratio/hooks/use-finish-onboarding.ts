import { supabase } from "@shared/services/supabase";
import { useAuth } from "@shared/hooks/use-auth";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

/**
 * Sets `onboarding_completed` in the auth metadata, which the onboarding guard reads, and goes home.
 * The user can write this flag, so it is for navigation only.
 * If it cannot be saved, stays on the step with `error` set: leaving would only bounce back.
 */
export function useFinishOnboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  async function finishOnboarding() {
    if (!user) return;

    setError(null);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          onboarding_completed: true,
        },
      });
      if (updateError) throw updateError;
    } catch {
      setError("Não foi possível concluir o cadastro. Tente novamente.");
      return;
    }

    void navigate("/home", { replace: true });
  }

  return { finishOnboarding, error };
}
