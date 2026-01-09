import { ChatbotPage } from "@features/chatbot-page";
import { HomePage } from "@features/home/home-page";
import { LoginPage } from "@features/login/login-page";
import { OnBoardingGlucosePage } from "@features/onboarding/glucose/onboarding-glucose-page";
import { OnBoardingGoalsPage } from "@features/onboarding/goals/onboarding-goals-page";
import { OnBoardingInsulinRatioPage } from "@features/onboarding/insulin-ratio/onboarding-insulin-ratio-page";
import { OnBoardingPantryPage } from "@features/onboarding/pantry/onboarding-pantry-page";
import { OnBoardingProfilePage } from "@features/onboarding/profile/onboarding-profile-page";
import { OnBoardingSensorPage } from "@features/onboarding/sensor/onboarding-sensor-page";
import { ProfilePage } from "@features/profile/profile-page";
import { RecipeDetailsPage } from "@features/recipe-details/recipe-details-page";
import { RegisterInsulinPage } from "@features/register-insulin/register-insulin-page";
import { CommunityPage } from "@features/ćommunity/community-page";

export const routes = [
    {
        path: "/",
        element: <LoginPage />,
        protected: false,
    },
    {
        path: "/onboarding/profile",
        element: <OnBoardingProfilePage />,
        protected: true,
    },
    {
        path: "/onboarding/sensor",
        element: <OnBoardingSensorPage />,
        protected: true,
    }, 
    {
        path: "/onboarding/glucose",
        element: <OnBoardingGlucosePage />,
        protected: true,
    },
    {
        path: "/onboarding/goals",
        element: <OnBoardingGoalsPage />,
        protected: true,
    },
    {
        path: "/onboarding/pantry",
        element: <OnBoardingPantryPage />,
        protected: true,
    },
    {
        path: "/onboarding/insulin-ratio",
        element: <OnBoardingInsulinRatioPage />,
        protected: true,
    },
    {
        path: "/home",
        element: <HomePage />,
        protected: true,
    },
    {
        path: "/register-insulin",
        element: <RegisterInsulinPage />,
        protected: true,
    },
    {
        path: '/recipe/:id',
        element: <RecipeDetailsPage />,
        protected: true,
    },
    {
        path: '/community',
        element: <CommunityPage />,
        protected: true,
    },
    {
        path: '/chat',
        element: <ChatbotPage />,
        protected: true,
    },
    {
        path: '/profile',
        element: <ProfilePage />,
        protected: true,
    }
]