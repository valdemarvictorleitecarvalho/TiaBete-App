import { useState } from "react";
import { saveGlucose } from "@shared/services/onboarding/glucose/glucose.service";
import type { GlucoseFormData } from "@shared/components/glucose-general-form/@types";
import { useNavigate } from "react-router-dom";

export function useConfigGlucose() {
  const navigate = useNavigate();

  const [value, setValue] = useState<GlucoseFormData>({
    value: 0,
    measuredAt: new Date().toISOString(),
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setError(null);

    if (value.value <= 0) {
      setError("Valor de glicemia inválido");
      return;
    }

    try {
      setSaving(true);
      await saveGlucose(value);
      void navigate(-1);
    } catch {
      setError("Não foi possível salvar a glicemia");
    } finally {
      setSaving(false);
    }
  };

  return {
    value,
    setValue,
    save,
    saving,
    error,
  };
}
