import { StepIndicator } from '@shared/components/step-indicator';
import { ConfirmButton } from '@shared/components/confirm-button';
import { GlucoseGeneralForm } from '@shared/components/glucose-general-form';
import { useOnboardingGlucose } from './hooks/use-onboarding-glucose';
import { ErrorToast } from '@shared/components/error-toast';

import './onboarding-glucose-page.css';

export const OnBoardingGlucosePage = () => {
    const {
        formData,
        setFormData,
        handleContinue,
        loading,
        error,
    } = useOnboardingGlucose();

    return (
        <div className="onboarding-glucose-container">
            <StepIndicator totalSteps={4} currentStep={1} />
    
            <div className="onboarding-glucose-content">
                <h1 className="onboarding-glucose-title">Glicemia</h1>
                <p className="onboarding-glucose-description">
                    Qual o valor da sua glicose agora? Digite o número que apareceu no seu aparelho
                </p>

                <GlucoseGeneralForm value={formData} onChange={setFormData} />
            </div>
    
            <div className="continue-button-glucose-onboarding">
                <ConfirmButton onClick={handleContinue} labelButton="Continuar" disabled={loading} />
            </div>

            {error && <ErrorToast message={error} />}
        </div>
    );
}