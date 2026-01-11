import type { SaveGlucoseDTO } from "@shared/services/onboarding/glucose/@types";
import { getMyGlucose, saveGlucose } from "@shared/services/onboarding/glucose/glucose.service";
import { useState } from "react";

export function useGlucose() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  async function save(data: SaveGlucoseDTO) {
    try {
      setLoading(true);
      setError(null);
      await saveGlucose(data);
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
      return await getMyGlucose();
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
