import { ConfirmButton } from "@shared/components/confirm-button";
import { StepIndicator } from "@shared/components/step-indicator";
import { InsulinRatioGeneralForm } from "@shared/components/insulin-ratio-general-form";

import './onboarding-insulin-ratio-page.css';

export const OnBoardingInsulinRatioPage = () => {
    return (
        <div className="onboarding-insulin-ratio-container">
            <StepIndicator totalSteps={4} currentStep={4} />

            <div className="onboarding-insulin-ratio-content">
                <h1 className="onboarding-insulin-ratio-title">Relação Insulina/Carboidrato</h1>
                <p className="onboarding-insulin-ratio-description">
                    Insira sua Razão I:C prescrita pelo médico. Ela define quantos gramas de carboidrato são cobertos por 1 unidade de insulina
                </p>

                <InsulinRatioGeneralForm />
            </div>

            <div className="finish-button-insulin-ratio-onboarding">
                <ConfirmButton urlToNavigate="/home" labelButton="Finalizar" />
            </div>
        </div>
    );
}