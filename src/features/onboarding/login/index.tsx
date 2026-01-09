import { ErrorToast } from '@shared/components/error-toast';
import { LockLaminatedIcon } from '@phosphor-icons/react';
import { ConfirmButton } from '@shared/components/confirm-button';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoginGeneralForm } from '@shared/components/login-general-form';

import './onboarding-login-page.css';

export const OnBoardingLoginPage = () => {
    const navigate = useNavigate();

    const [error, setError] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const handleManualEntry = () => {
        navigate("/onboarding/profile");
    };


    const handleConnect = () => {
        if (!formData.email || !formData.password) {
        setError(true);
        return;
        }

        navigate("/home");
    };

    return (
        <div className="onboarding-login-container">
            <div className="onboarding-login-content">
                <h1 className="onboarding-login-title">Login</h1>

                <p className="onboarding-login-description">
                    Insira suas credenciais para acessar a sua conta TiaBete.
                </p>

                <LoginGeneralForm onChange={setFormData} />

                <div className="login-desc-wrapper">
                <LockLaminatedIcon size={16} className="login-desc-icon" />
                <p>
                    Seus dados são usados apenas para garantir sua identidade e não são compartilhados.
                </p>
                </div>
            </div>

            <div className="connect-button-login-onboarding">
                <ConfirmButton labelButton="Entrar" onClick={handleConnect} />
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