import { useState, useEffect } from "react";
import { savePantry, getMyPantry } from "@shared/services/onboarding/pantry/pantry.service";
import { useNavigate } from "react-router-dom";

export const useConfigPantry = () => {
  const navigate = useNavigate();

  const [value, setValue] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getMyPantry(); 
        setValue(Array.isArray(data) ? data : []); 
      } catch {
        setError("Não foi possível carregar os itens da despensa");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const toggleItem = (id: string) => {
    setValue((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const save = async () => {
    try {
      setSaving(true);
      setError(null);
      await savePantry({ items: value });
      navigate("/profile");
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
  };
};
