import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { savePantry } from "@shared/services/onboarding/pantry/pantry.service";

export function useOnboardingPantry() {
  const navigate = useNavigate();

  const [items, setItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.includes(id)
        ? prev.filter((i) => i !== id)
        : [...prev, id]
    );
  };

  const handleContinue = async () => {
    setError(null);

    try {
      setLoading(true);
      await savePantry({ items });
      void navigate("/onboarding/insulin-ratio");
    } catch {
      setError("Não foi possível salvar sua despensa");
    } finally {
      setLoading(false);
    }
  };

  return {
    items,
    toggleItem,
    handleContinue,
    loading,
    error,
  };
}
