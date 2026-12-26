import { useGoals } from "@shared/hooks/onboarding/use-goals";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function useOnboardingGoals() {
  const navigate = useNavigate();
  const { save, loading } = useGoals();

  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    min: 0,
    max: 0,
  });

  const handleContinue = async () => {
    setError(null);

    if (formData.min <= 0 || formData.max <= 0 || formData.min >= formData.max) {
      setError("Intervalo de glicemia inválido");
      return;
    }

    try {
      await save(formData);
      void navigate("/onboarding/pantry");
    } catch {
      setError("Não foi possível salvar as metas");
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
