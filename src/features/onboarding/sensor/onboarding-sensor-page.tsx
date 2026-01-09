import { useState } from "react";
import { ConfirmButton } from "@shared/components/confirm-button"
import { StepIndicator } from "@shared/components/step-indicator"
import { SensorGeneralForm } from "../../../shared/components/sensor-general-form";
import { LockLaminatedIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { ErrorToast } from "@shared/components/error-toast";

import './onboarding-sensor-page.css';

export const OnBoardingSensorPage = () => {
  const navigate = useNavigate();

  const [error, setError] = useState(false);
  const [formData, setFormData] = useState({
    emailLibreLinkUp: "",
    passwordLibreLinkUp: ""
  });

  const handleManualEntry = () => {
    navigate("/onboarding/glucose");
  };

  const handleConnect = () => {
    if (!formData.emailLibreLinkUp || !formData.passwordLibreLinkUp) {
      setError(true);
      return;
    }

    navigate("/onboarding/goals");
  };

  return (
    <div className="onboarding-sensor-container">
      <StepIndicator totalSteps={4} currentStep={1} />

      <div className="onboarding-sensor-content">
        <h1 className="onboarding-sensor-title">Conectar Sensor</h1>

        <p className="onboarding-sensor-description">
          Insira suas credenciais do LibreLinkUp para sincronização automática
        </p>

        <SensorGeneralForm onChange={setFormData} />

        <div className="sensor-desc-wrapper">
          <LockLaminatedIcon size={16} className="sensor-desc-icon" />
          <p>
            Seus dados são usados apenas para leitura segura da glicemia e não são compartilhados.
          </p>
        </div>
      </div>

      <div className="connect-button-sensor-onboarding">
        <ConfirmButton labelButton="Conectar" onClick={handleConnect} />
      </div>

      <div className="error-toast-wrapper">
        {error && <ErrorToast message="Credenciais Incorretas" />}
      </div>

      <div className="manual-sensor-wrapper">
        <button className="manual-sensor-button" onClick={handleManualEntry}>
          Não tem Libre? Adicione sua glicemia manualmente
        </button>
      </div>
    </div>
  );
};
