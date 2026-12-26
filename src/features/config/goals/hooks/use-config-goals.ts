import type { GoalsFormData } from "@shared/components/goals-general-form/@types";
import { getMyGoals, saveGoals } from "@shared/services/onboarding/goals/goals.service";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Edits the target glucose range. If loading fails, saving is blocked so the empty form cannot
 * replace what is stored.
 */
export const useConfigGoals = () => {
  const navigate = useNavigate();

  const [value, setValue] = useState<GoalsFormData>({
    min: 0,
    max: 0,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The form is empty then: saving it would replace what is stored.
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await getMyGoals();

        if (data) {
          setValue({
            min: data.min_glucose,
            max: data.max_glucose,
          });
        }
      } catch (err) {
        console.error(err);
        setError("Não foi possível carregar as metas");
        setLoadFailed(true);
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, []);

  const save = async () => {
    if (loadFailed) return;

    setError(null);

    if (value.min <= 0 || value.max <= 0 || value.min >= value.max) {
      setError("Intervalo de glicemia inválido");
      return;
    }

    try {
      setSaving(true);
      await saveGoals({
        min: value.min,
        max: value.max,
      });
      void navigate(-1);
    } catch {
      setError("Não foi possível salvar as metas");
    } finally {
      setSaving(false);
    }
  };

  return {
    value,
    setValue,
    save,
    loading,
    saving,
    error,
    loadFailed,
  };
}
