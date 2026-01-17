import { useState, useEffect } from "react";
import { getMyInsulinRatio, saveInsulinRatio } from "@shared/services/onboarding/insulin-ratio/insulin-ratio.service";
import type { InsulinRatioByTime, SaveInsulinRatioDTO } from "@shared/services/onboarding/insulin-ratio/@types";
import { useNavigate } from "react-router-dom";
import { InsulinRatioMeals } from "@shared/components/insulin-ratio-general-form/@constants";

export const useConfigInsulinRatio = () => {
  const navigate = useNavigate();

  const [customByTime, setCustomByTime] = useState(false);
  const [singleRatio, setSingleRatio] = useState("0");
  const [timeRatios, setTimeRatios] = useState<InsulinRatioByTime[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

        const isCustom = data.custom_by_time ?? false; 
        
        setCustomByTime(isCustom);

        if (isCustom) {
          setTimeRatios(data.ratios); 
          setSingleRatio("0"); 
        } else {
          setSingleRatio(data.ratios?.value ?? "0");
          
          setTimeRatios(InsulinRatioMeals);
        }
      } catch (err) {
        console.error(err);
        setError("Não foi possível carregar a razão insulina/carboidrato");
      } finally {
        setLoading(false);
      }
    }

    load();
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
    try {
      setSaving(true);
      setError(null);

      const dto: SaveInsulinRatioDTO = {
        customByTime,
        ratios: customByTime ? timeRatios : { value: singleRatio },
      };

      await saveInsulinRatio(dto);
      navigate(-1);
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
  };
};