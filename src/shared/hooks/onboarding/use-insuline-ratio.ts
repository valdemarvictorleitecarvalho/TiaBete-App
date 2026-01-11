import type { SaveInsulinRatioDTO } from "@shared/services/onboarding/insulin-ratio/@types";
import { getMyInsulinRatio, saveInsulinRatio } from "@shared/services/onboarding/insulin-ratio/insulin-ratio.service";
import { useState } from "react";

export function useInsulinRatio() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  async function save(data: SaveInsulinRatioDTO) {
    try {
      setLoading(true);
      setError(null);
      await saveInsulinRatio(data);
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function load() {
    try {
      setLoading(true);
      setError(null);
      return await getMyInsulinRatio();
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return {
    save,
    load,
    loading,
    error,
  };
}
