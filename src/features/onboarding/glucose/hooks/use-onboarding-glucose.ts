import { useGlucose } from "@shared/hooks/onboarding/use-glucose";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function useOnboardingGlucose() {
  const navigate = useNavigate();
  const { save, loading } = useGlucose();

  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    value: 0,
    measuredAt: new Date().toISOString(),
  });

  const handleContinue = async () => {
    setError(null);

    if (formData.value <= 0) {
      setError("Valor de glicemia inválido");
      return;
    }

    try {
      await save(formData);
      void navigate("/onboarding/goals");
    } catch {
      setError("Não foi possível salvar a glicemia");
    }
  };

  return {
    formData,
    setFormData,
    handleContinue,
    loading,
    error,
  };
}
