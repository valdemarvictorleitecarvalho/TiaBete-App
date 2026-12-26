import { Outlet } from "react-router-dom";
import { OnboardingGuard } from "@shared/guards/onboarding-guard";

/** Root of the router: runs `OnboardingGuard` alongside the matched page. */
export const RootLayout = () => {
  return (
    <>
      <OnboardingGuard />
      <Outlet />
    </>
  );
}
