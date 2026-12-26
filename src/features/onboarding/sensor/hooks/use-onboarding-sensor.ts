import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSensor } from "@shared/hooks/onboarding/use-sensor";

type SensorFormData = {
  emailLibreLinkUp: string;
  passwordLibreLinkUp: string;
};

export function useOnboardingSensor() {
  const navigate = useNavigate();
  const { save, loading } = useSensor();

  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<SensorFormData>({
    emailLibreLinkUp: "",
    passwordLibreLinkUp: "",
  });

  const handleManualEntry = () => {
    void navigate("/onboarding/glucose");
  };

  const handleConnect = async () => {
    setError(null);

    if (!formData.emailLibreLinkUp || !formData.passwordLibreLinkUp) {
      setError("Credenciais inválidas");
      return;
    }

    try {
      await save({
        email: formData.emailLibreLinkUp,
        password: formData.passwordLibreLinkUp,
      });

      void navigate("/onboarding/goals");
    } catch {
      setError("Não foi possível conectar");
    }
  };

  return {
    formData,
    setFormData,
    error,
    loading,
    handleConnect,
    handleManualEntry,
  };
}
