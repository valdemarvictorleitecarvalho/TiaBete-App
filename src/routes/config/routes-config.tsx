import { ChatbotPage } from "@features/chatbot/chatbot-page";
import { ConfigGlucosePage } from "@features/config/glucose/config-glucose-page";
import { ConfigGoalsPage } from "@features/config/goals/config-goals-page";
import { ConfigInsulinRatioPage } from "@features/config/insulin-ratio/config-insulin-ratio-page";
import { ConfigPantryPage } from "@features/config/pantry/config-pantry-page";
import { ConfigProfilePage } from "@features/config/profile/config-profile-page";
import { ConfigSensorPage } from "@features/config/sensor/config-sensor-page";
import { HomePage } from "@features/home/home-page";
import { LoginPage } from "@features/login/login-page";
import { OnBoardingGlucosePage } from "@features/onboarding/glucose/onboarding-glucose-page";
import { OnBoardingGoalsPage } from "@features/onboarding/goals/onboarding-goals-page";
import { OnBoardingInsulinRatioPage } from "@features/onboarding/insulin-ratio/onboarding-insulin-ratio-page";
import { OnBoardingLoginPage } from "@features/onboarding/login";
import { OnBoardingPantryPage } from "@features/onboarding/pantry/onboarding-pantry-page";
import { OnBoardingProfilePage } from "@features/onboarding/profile/onboarding-profile-page";
import { OnBoardingSensorPage } from "@features/onboarding/sensor/onboarding-sensor-page";
import { ProfilePage } from "@features/profile/profile-page";
import { RecipeDetailsPage } from "@features/recipe-details/recipe-details-page";
import { RegisterInsulinPage } from "@features/register-insulin/register-insulin-page";
import { RegisterMealPage } from "@features/register-meal/register-meal-page";
import { SupportLocationPage } from "@features/support-locations/support-location-page";
import { CommunityPage } from "@features/community/community-page";
import { RecordsPage } from "@features/records/records-page";
import { ConfigSupportNetworkPage } from "@features/config/support-network/support-network-page";
import { AchievementsPage } from "@features/community/components/achievements/achievements-page";

/**
 * `protected` routes require a signed-in user (see `PrivateRoute`).
 * The first onboarding steps are public because the account does not exist yet.
 */
export const routes = [
    {
        path: "/",
        element: <LoginPage />,
        protected: false,
    },
    {
        path: "/onboarding/login",
        element: <OnBoardingLoginPage />,
        protected: false,
    },
    {
        path: "/onboarding/profile",
        element: <OnBoardingProfilePage />,
        protected: false,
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
        path: "/register-meal",
        element: <RegisterMealPage />,
        protected: true,
    },
    {
        path: '/recipe/:id',
        element: <RecipeDetailsPage />,
        protected: true,
    },
    {
        path: '/records',
        element: <RecordsPage />,
        protected: true,
    },
    {
        path: '/community',
        element: <CommunityPage />,
        protected: true,
    },
    {
        path: '/community/support-location',
        element: <SupportLocationPage />,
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
    },
    {
        path: '/profile/achievements',
        element: <AchievementsPage />,
        protected: true,
    },
    {
        path: "/config/sensor",
        element: <ConfigSensorPage />,
        protected: true,
    }, 
    {
        path: "/config/glucose",
        element: <ConfigGlucosePage />,
        protected: true,
    },
    {
        path: "/config/goals",
        element: <ConfigGoalsPage />,
        protected: true,
    },
    {
        path: "/config/pantry",
        element: <ConfigPantryPage />,
        protected: true,
    },
    {
        path: "/config/insulin-ratio",
        element: <ConfigInsulinRatioPage />,
        protected: true,
    },
    {
        path: "/config/support-network",
        element: <ConfigSupportNetworkPage />,
        protected: true,
    },
    {
        path: "/config/profile",
        element: <ConfigProfilePage />,
        protected: true,
    },
]