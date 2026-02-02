import { ConfirmButton } from "@shared/components/confirm-button";
import { StepIndicator } from "@shared/components/step-indicator";
import { PantryGeneralForm } from "@shared/components/pantry-general-form";
import { useOnboardingPantry } from "./hooks/use-onboarding-pantry";
import { ErrorToast } from "@shared/components/error-toast";

import './onboarding-pantry-page.css';

export const OnBoardingPantryPage = () => {
    const {
        items,
        toggleItem,
        handleContinue,
        loading,
        error,
    } = useOnboardingPantry();

    return (
        <div className="onboarding-pantry-container">
            <StepIndicator totalSteps={4} currentStep={3} />

            <div className="onboarding-pantry-content">
                <h1 className="onboarding-pantry-title">Despensa Inteligente</h1>
                <p className="onboarding-pantry-description">
                    Marque os alimentos que você costuma ter em casa. Vamos usar isso para sugerir receitas práticas para o seu dia a dia
                </p>

                <PantryGeneralForm value={items} onToggle={toggleItem} />
            </div>
    
            <div className="continue-button-pantry-onboarding">
                <ConfirmButton onClick={handleContinue} labelButton="Continuar" disabled={loading} />
            </div>

            {error && <ErrorToast message={error} />}
        </div>
    );
}