import { ConfirmButton } from "@shared/components/confirm-button";
import { StepIndicator } from "@shared/components/step-indicator";
import { PantryGeneralForm } from "@shared/components/pantry-general-form";

import './onboarding-pantry-page.css';

export const OnBoardingPantryPage = () => {
    return (
        <div className="onboarding-pantry-container">
            <StepIndicator totalSteps={4} currentStep={3} />

            <div className="onboarding-pantry-content">
                <h1 className="onboarding-pantry-title">Despensa Inteligente</h1>
                <p className="onboarding-pantry-description">Marque os itens que você costumar ter em casa para receber sugestões de receitas</p>

                <PantryGeneralForm />
            </div>
    
            <div className="continue-button-pantry-onboarding">
                <ConfirmButton urlToNavigate="/onboarding/insulin-ratio" labelButton="Continuar" />
            </div>
        </div>
    );
}