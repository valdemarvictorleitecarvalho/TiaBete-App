import { useState } from "react";
import { saveInsulinRatio } from "@shared/services/onboarding/insulin-ratio/insulin-ratio.service";
import { InsulinRatioMeals } from "@shared/components/insulin-ratio-general-form/@constants";

export function useOnboardingInsulinRatio() {
  const [customByTime, setCustomByTime] = useState(true);
  const [timeRatios, setTimeRatios] = useState(InsulinRatioMeals);
  const [singleRatio, setSingleRatio] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateTimeRatio = (index: number, value: string) => {
    setTimeRatios((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], value };
      return updated;
    });
  };

  /** Returns false, with `error` set, instead of throwing. */
  const submit = async () => {
    setError(null);

    try {
      setLoading(true);

      const ratios = customByTime
        ? timeRatios
        : { value: singleRatio };

      await saveInsulinRatio({
        customByTime,
        ratios,
      });
      return true;
    } catch {
      setError("Não foi possível salvar a razão de insulina");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    customByTime,
    setCustomByTime,
    timeRatios,
    updateTimeRatio,
    singleRatio,
    setSingleRatio,
    submit,
    loading,
    error,
  };
}
