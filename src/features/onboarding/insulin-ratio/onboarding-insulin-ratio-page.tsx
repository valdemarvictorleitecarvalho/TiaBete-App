import { ConfirmButton } from "@shared/components/confirm-button";
import { StepIndicator } from "@shared/components/step-indicator";
import { InsulinRatioGeneralForm } from "@shared/components/insulin-ratio-general-form";
import { ErrorToast } from "@shared/components/error-toast";
import { useOnboardingInsulinRatio } from "./hooks/use-onboarding-insulin-ratio";
import { useFinishOnboarding } from "./hooks/use-finish-onboarding";

import "./onboarding-insulin-ratio-page.css";

export const OnBoardingInsulinRatioPage = () => {
  const {
    customByTime,
    setCustomByTime,
    timeRatios,
    updateTimeRatio,
    singleRatio,
    setSingleRatio,
    submit,
    loading,
    error,
  } = useOnboardingInsulinRatio();

  const { finishOnboarding, error: finishError } = useFinishOnboarding();

  const handleFinish = async () => {
    if (await submit()) await finishOnboarding();
  };

  return (
    <div className="onboarding-insulin-ratio-container">
      <StepIndicator totalSteps={4} currentStep={4} />

      <div className="onboarding-insulin-ratio-content">
        <h1 className="onboarding-insulin-ratio-title">
          Relação Insulina/Carboidrato
        </h1>

        <p className="onboarding-insulin-ratio-description">
          Configure o valor que seu médico passou: quantos gramas de carboidrato <strong>1 unidade</strong> de insulina consegue cobrir?
        </p>

        <InsulinRatioGeneralForm
          customByTime={customByTime}
          onToggleCustom={() => setCustomByTime(!customByTime)}
          timeRatios={timeRatios}
          onTimeRatioChange={updateTimeRatio}
          singleRatio={singleRatio}
          onSingleRatioChange={setSingleRatio}
        />
      </div>

      <div className="finish-button-insulin-ratio-onboarding">
        <ConfirmButton
          onClick={handleFinish}
          labelButton="Finalizar"
          disabled={loading}
        />
      </div>

      {(error ?? finishError) && <ErrorToast message={(error ?? finishError)!} />}
    </div>
  );
};
