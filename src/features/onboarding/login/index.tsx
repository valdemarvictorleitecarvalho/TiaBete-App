import { ErrorToast } from '@shared/components/error-toast';
import { LockLaminatedIcon } from '@phosphor-icons/react';
import { ConfirmButton } from '@shared/components/confirm-button';
import { LoginGeneralForm } from '@shared/components/login-general-form';
import { useOnboardingLogin } from './hooks/use-onboarding-login';

import './onboarding-login-page.css';

export const OnBoardingLoginPage = () => {
    const {
        formData,
        setFormData,
        error,
        loading,
        handleConnect,
        handleManualEntry,
    } = useOnboardingLogin();

    return (
        <div className="onboarding-login-container">
            <div className="onboarding-login-content">
                <h1 className="onboarding-login-title">Login</h1>

                <p className="onboarding-login-description">
                    Insira suas credenciais para acessar a sua conta TiaBete.
                </p>

                <LoginGeneralForm value={formData} onChange={setFormData} />

                <div className="login-desc-wrapper">
                <LockLaminatedIcon size={16} className="login-desc-icon" />
                <p>
                    Seus dados são usados apenas para garantir sua identidade e não são compartilhados.
                </p>
                </div>
            </div>

            <div className="connect-button-login-onboarding">
                <ConfirmButton 
                  labelButton="Entrar" 
                  onClick={handleConnect} 
                  disabled={loading}
                />
            </div>

            <div className="error-toast-wrapper">
                {error && <ErrorToast message="Credenciais Incorretas" />}
            </div>

            <div className="manual-login-wrapper">
                <button className="manual-login-button" onClick={handleManualEntry}>
                    Não tem uma conta? Cadastre-se manualmente
                </button>
            </div>
      </div>
    );
}