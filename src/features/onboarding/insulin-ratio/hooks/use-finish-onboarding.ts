import { supabase } from "@shared/services/supabase";
import { useAuth } from "@shared/hooks/use-auth";
import { useNavigate } from "react-router-dom";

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
