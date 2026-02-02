import { ConfirmButton } from "@shared/components/confirm-button";
import { StepIndicator } from "@shared/components/step-indicator";
import { GoalsGeneralForm } from "@shared/components/goals-general-form";
import { ErrorToast } from "@shared/components/error-toast";
import { useOnboardingGoals } from "./hooks/use-onboarding-goals";

import './onboarding-goals-page.css';

export const OnBoardingGoalsPage = () => {
    const {
        formData,
        setFormData,
        handleContinue,
        loading,
        error,
    } = useOnboardingGoals();

    return (
        <div className="onboarding-goals-container">
            <StepIndicator totalSteps={4} currentStep={2} />
    
            <div className="onboarding-goals-content">
                <h1 className="onboarding-goals-title">Definir Metas de Glicemia</h1>
                <p className="onboarding-goals-description">
                    Defina os valores mínimo e máximo ideais para sua glicose. Assim, saberemos avisar se ela estiver alta ou baixa demais
                </p>

                <GoalsGeneralForm value={formData} onChange={setFormData} />
            </div>
    
            <div className="continue-button-goals-onboarding">
                <ConfirmButton onClick={handleContinue} labelButton="Continuar" disabled={loading} />
            </div>

            {error && <ErrorToast message={error} />}
        </div>
    );
}