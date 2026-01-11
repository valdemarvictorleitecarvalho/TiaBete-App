import { Outlet } from "react-router-dom";
import { OnboardingGuard } from "@shared/guards/onboarding-guard";

export const RootLayout = () => {
  return (
    <>
      <OnboardingGuard />
      <Outlet />
    </>
  );
}
