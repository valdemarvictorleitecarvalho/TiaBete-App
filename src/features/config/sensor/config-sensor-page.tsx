import { useState } from "react";
import { ConfirmButton } from "@shared/components/confirm-button"
import { SensorGeneralForm } from "../../../shared/components/sensor-general-form";
import { LockLaminatedIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { ErrorToast } from "@shared/components/error-toast";
import { ReturnArrow } from "@shared/components/return-arrow";
import { Header } from "@shared/components/header";

import './config-sensor-page.css';

export const ConfigSensorPage = () => {
  const navigate = useNavigate();

  const [error, setError] = useState(false);
  const [formData, setFormData] = useState({
    emailLibreLinkUp: "",
    passwordLibreLinkUp: ""
  });

  const handleManualEntry = () => {
    navigate("/config/glucose");
  };

  const handleConnect = () => {
    if (!formData.emailLibreLinkUp || !formData.passwordLibreLinkUp) {
      setError(true);
      return;
    }

    navigate("/profile");
  };

  return ( 
    <>
      <Header leftComponent={<ReturnArrow />} showProfileButton={false} />

      <div className="config-sensor-container">
        <div className="config-sensor-content">
          <h1 className="config-sensor-title">Conectar Sensor</h1>

          <p className="config-sensor-description">
            Insira suas credenciais do LibreLinkUp para sincronização automática
          </p>

          <SensorGeneralForm onChange={setFormData} />

          <div className="sensor-config-desc-wrapper">
            <LockLaminatedIcon size={16} className="sensor-config-desc-icon" />
            <p>
              Seus dados são usados apenas para leitura segura da glicemia e não são compartilhados.
            </p>
          </div>
        </div>

        <div className="connect-button-sensor-config">
          <ConfirmButton labelButton="Conectar" onClick={handleConnect} />
        </div>

        <div className="error-config-toast-wrapper">
          {error && <ErrorToast message="Credenciais Incorretas" />}
        </div>

        <div className="manual-config-sensor-wrapper">
          <button className="manual-config-sensor-button" onClick={handleManualEntry}>
            Não tem Libre? Adicione sua glicemia manualmente
          </button>
        </div>
      </div>
    </>
  );
};
