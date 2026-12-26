import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@shared/hooks/use-auth";

const ONBOARDING_ROUTES_PREFIX = "/onboarding";

/**
 * Keeps a signed-in user on the right side of onboarding, based on the
 * `onboarding_completed` user metadata: finished users leave `/onboarding/*` for `/home`,
 * the others are sent to `/onboarding/sensor`. Signed-out visitors are left alone.
 */
export function OnboardingGuard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading || !user) return;

    const onboardingCompleted =
      user.user_metadata?.onboarding_completed === true;

    const isOnboardingRoute =
      location.pathname.startsWith(ONBOARDING_ROUTES_PREFIX);

    if (onboardingCompleted && isOnboardingRoute) {
      void navigate("/home", { replace: true });
      return;
    }

    if (!onboardingCompleted && !isOnboardingRoute) {
      void navigate("/onboarding/sensor", { replace: true });
    }
  }, [user, loading, location.pathname, navigate]);

  return null; 
}
