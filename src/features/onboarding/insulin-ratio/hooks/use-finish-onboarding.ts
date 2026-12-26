import { supabase } from "@shared/services/supabase";
import { useAuth } from "@shared/hooks/use-auth";
import { useNavigate } from "react-router-dom";

/**
 * Sets `onboarding_completed` in the auth metadata, which the onboarding guard reads, and goes home.
 * The user can write this flag, so it is for navigation only.
 */
export function useFinishOnboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();

  async function finishOnboarding() {
    if (!user) return;

    await supabase.auth.updateUser({
      data: {
        onboarding_completed: true,
      },
    });

    navigate("/home", { replace: true });
  }

  return { finishOnboarding };
}
