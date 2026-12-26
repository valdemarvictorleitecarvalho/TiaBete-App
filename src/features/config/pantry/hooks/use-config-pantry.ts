import { useState, useEffect } from "react";
import { savePantry, getMyPantry } from "@shared/services/onboarding/pantry/pantry.service";
import { useNavigate } from "react-router-dom";

/**
 * Edits the pantry; saving replaces the whole stored list. If loading fails, saving is blocked so
 * the empty form cannot erase it.
 */
export const useConfigPantry = () => {
  const navigate = useNavigate();

  const [value, setValue] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The form is empty then: saving it would replace what is stored.
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await getMyPantry(); 
        setValue(Array.isArray(data) ? data : []); 
      } catch {
        setError("Não foi possível carregar os itens da despensa");
        setLoadFailed(true);
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, []);

  const toggleItem = (id: string) => {
    setValue((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const save = async () => {
    if (loadFailed) return;

    try {
      setSaving(true);
      setError(null);
      await savePantry({ items: value });
      void navigate(-1);
    } catch {
      setError("Não foi possível salvar a despensa");
    } finally {
      setSaving(false);
    }
  };

  return {
    value,
    toggleItem,
    save,
    loading,
    saving,
    error,
    loadFailed,
  };
};
