import { registerInsulin } from "@shared/services/register-insulin/register-insuline.service";
import type { InsulinReason, InsulinType } from "@shared/services/register-insulin/@types";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Form state of an insulin dose. The dose is stamped with the time of confirmation and needs
 * at least one unit. Success navigates to the records; failure sets `error`.
 */
export function useRegisterInsulin() {
  const navigate = useNavigate();
  
  const [units, setUnits] = useState(0);
  const [insulinType, setInsulinType] = useState<InsulinType>("rapid");
  const [reason, setReason] = useState<InsulinReason>("meal");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const incrementUnits = () => setUnits((u) => u + 1);
  const decrementUnits = () => setUnits((u) => Math.max(0, u - 1));

  const register = async () => {
    if (units === 0) {
      setError("Adicione ao menos uma unidade de insulina");
      return;
    }
    setError(null);

    try {
      setLoading(true);
      
      await registerInsulin({
        units,
        type: insulinType,
        reason,
        date: new Date(),
      });

      void navigate("/records"); 
      
    } catch (err) {
      console.error(err);
      setError("Erro ao salvar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const now = new Date();
  const dateStr = `Hoje, ${now.getHours().toString().padStart(2, "0")}:${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;

  return {
    units,
    insulinType,
    reason,
    dateStr,
    loading,
    error,
    setInsulinType,
    setReason,
    incrementUnits,
    decrementUnits,
    register,
  };
}