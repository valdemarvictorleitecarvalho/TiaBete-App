import { useState, useEffect } from "react";
import { getMyInsulinRatio, saveInsulinRatio } from "@shared/services/onboarding/insulin-ratio/insulin-ratio.service";
import type { InsulinRatioByTime, SaveInsulinRatioDTO } from "@shared/services/onboarding/insulin-ratio/@types";
import { useNavigate } from "react-router-dom";
import { InsulinRatioMeals } from "@shared/components/insulin-ratio-general-form/@constants";

/**
 * Edits the grams of carbohydrate covered by 1 unit of insulin, either a single value or one per meal.
 * If loading fails, saving is blocked so the empty form cannot replace what is stored.
 */
export const useConfigInsulinRatio = () => {
  const navigate = useNavigate();

  const [customByTime, setCustomByTime] = useState(false);
  const [singleRatio, setSingleRatio] = useState("0");
  const [timeRatios, setTimeRatios] = useState<InsulinRatioByTime[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The form is empty then: saving it would replace what is stored.
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await getMyInsulinRatio();

        if (!data) {
          setSingleRatio("0");
          setTimeRatios(InsulinRatioMeals);
          setCustomByTime(false);
          return;
        }

        setCustomByTime(data.customByTime);

        if (Array.isArray(data.ratios)) {
          setTimeRatios(data.ratios);
          setSingleRatio("0");
        } else {
          setSingleRatio(data.ratios.value || "0");
          setTimeRatios(InsulinRatioMeals);
        }
      } catch (err) {
        console.error(err);
        setError("Não foi possível carregar a razão insulina/carboidrato");
        setLoadFailed(true);
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, []);

  const toggleCustom = () => {
    setCustomByTime((prev) => {
        const newValue = !prev;
        
        if (newValue && timeRatios.length === 0) {
            setTimeRatios(InsulinRatioMeals);
        }
        
        return newValue;
    });
  };

  const handleTimeRatioChange = (index: number, value: string) => {
    setTimeRatios((prev) => {
      if (!prev[index]) return prev; 
      
      const copy = [...prev];
      copy[index] = { ...copy[index], value };
      return copy;
    });
  };

  const save = async () => {
    if (loadFailed) return;

    try {
      setSaving(true);
      setError(null);

      const dto: SaveInsulinRatioDTO = {
        customByTime,
        ratios: customByTime ? timeRatios : { value: singleRatio },
      };

      await saveInsulinRatio(dto);
      void navigate(-1);
    } catch {
      setError("Não foi possível salvar a razão insulina/carboidrato");
    } finally {
      setSaving(false);
    }
  };

  return {
    customByTime,
    toggleCustom,
    singleRatio,
    onSingleRatioChange: setSingleRatio,
    timeRatios,
    onTimeRatioChange: handleTimeRatioChange,
    save,
    loading,
    saving,
    error,
    loadFailed,
  };
};