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

  const save = async () => {
    if (value.value <= 0) {
      throw new Error("Valor de glicemia inválido");
    }

    try {
      setSaving(true);
      await saveGlucose(value);
    } finally {
      setSaving(false);
      navigate(-1);
    }
  };

  return {
    value,
    setValue,
    save,
    saving,
  };
}
