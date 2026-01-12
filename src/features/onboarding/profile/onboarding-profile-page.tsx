import { StepIndicator } from "@shared/components/step-indicator";
import { ProfileGeneralAvatar } from "@shared/components/profile-general-avatar";
import { ProfileGeneralForm } from "@shared/components/profile-general-form";
import { ConfirmButton } from "@shared/components/confirm-button";
import { useOnBoardingProfile } from "./hooks/use-onboarding-profile";
import { ErrorToast } from "@shared/components/error-toast";

import "./onboarding-profile-page.css";

export const OnBoardingProfilePage = () => {
  const {
    formData,
    setFormData,
    setAvatarFile,
    handleContinue,
    error,
    loading,
  } = useOnBoardingProfile();

  return (
    <div className="onboarding-profile-container">
      <StepIndicator totalSteps={4} currentStep={0} />

      <div className="onboarding-profile-content">
        <h1 className="onboarding-profile-title">Quem é você?</h1>

        <ProfileGeneralAvatar onFileSelect={setAvatarFile} />

        <ProfileGeneralForm
          value={formData}
          onChange={setFormData}
        />
      </div>

      <div className="continue-button-profile-onboarding">
        <ConfirmButton
          labelButton="Continuar"
          onClick={handleContinue}
          disabled={loading}
        />
      </div>

      {error && <ErrorToast message={error} />}
    </div>
  );
};
