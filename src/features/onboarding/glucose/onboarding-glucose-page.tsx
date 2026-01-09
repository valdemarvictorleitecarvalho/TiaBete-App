import { StepIndicator } from '@shared/components/step-indicator';
import { ConfirmButton } from '@shared/components/confirm-button';
import { GlucoseGeneralForm } from '@shared/components/glucose-general-form';

import './onboarding-glucose-page.css';

export const OnBoardingGlucosePage = () => {
    return (
        <div className="onboarding-glucose-container">
            <StepIndicator totalSteps={4} currentStep={1} />
    
            <div className="onboarding-glucose-content">
                <h1 className="onboarding-glucose-title">Glicemia</h1>
                <p className="onboarding-glucose-description">Insira manualmente a sua glicemia no momento</p>

                <GlucoseGeneralForm />
            </div>
    
            <div className="continue-button-glucose-onboarding">
                <ConfirmButton urlToNavigate="/onboarding/goals" labelButton="Continuar" />
            </div>
        </div>
    );
}