import { LoginPage } from "@features/login/login-page";
import { ProfileOnBoardingPage } from "@features/onboarding/profile/profile-onboarding-page";

export const routes = [
    {
        path: "/",
        element: <LoginPage />,
        protected: false,
    },
    {
        path: "/onboarding/profile",
        element: <ProfileOnBoardingPage />,
        protected: true,
    },
    /** 
    {
        path: "/onboarding/sensor",
        element: <SensorOnBoardingPage />,
        protected: true,
    },
    {
        path: "/onboarding/glucose",
        element: <GlucoseOnBoardingPage />,
        protected: true,
    },
    {
        path: "/onboarding/goals",
        element: <GoalsOnBoardingPage />,
        protected: true,
    },
    {
        path: "/onboarding/pantry",
        element: <PantryOnBoardingPage />,
        protected: true,
    },
    {
        path: "/onboarding/insulin-ratio",
        element: <InsulinRatioOnBoardingPage />,
        protected: true,
    },
    */
]