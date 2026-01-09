import { ConfirmButton } from "@shared/components/confirm-button";
import { StepIndicator } from "@shared/components/step-indicator";
import { GoalsGeneralForm } from "@shared/components/goals-general-form";

import './onboarding-goals-page.css';

export const OnBoardingGoalsPage = () => {
    return (
        <div className="onboarding-goals-container">
            <StepIndicator totalSteps={4} currentStep={2} />
    
            <div className="onboarding-goals-content">
                <h1 className="onboarding-goals-title">Definir Metas de Glicemia</h1>
                <p className="onboarding-goals-description">Insira seu intervalo alvo para personalizar alertas e relatórios</p>

                <GoalsGeneralForm />
            </div>
    
            <div className="continue-button-goals-onboarding">
                <ConfirmButton urlToNavigate="/onboarding/pantry" labelButton="Continuar" />
            </div>
        </div>
    );
}