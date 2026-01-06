import { StepIndicator } from "@shared/components/step-indicator";
import { OnBoardingProfileAvatar } from "./components/avatar";
import { OnBoardingProfileForm } from "./components/form";
import { ConfirmButton } from "@shared/components/confirm-button";

import "./onboarding-profile-page.css";

export const OnBoardingProfilePage = () => {

  return (
    <div className="onboarding-profile-container">
      <StepIndicator totalSteps={4} currentStep={0} />

      <div className="onboarding-profile-content">
        <h1 className="onboarding-profile-title">Quem é você?</h1>
        <OnBoardingProfileAvatar />

        <OnBoardingProfileForm />
      </div>

      <div className="continue-button-profile-onboarding">
        <ConfirmButton urlToNavigate="/onboarding/sensor" labelButton="Continuar" />
      </div>
    </div>
  );
};
