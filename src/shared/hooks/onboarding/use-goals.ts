import type { SaveGoalsDTO } from "@shared/services/onboarding/goals/@types";
import { getMyGoals, saveGoals } from "@shared/services/onboarding/goals/goals.service";
import { useState } from "react";

export function useGoals() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  async function save(data: SaveGoalsDTO) {
    try {
      setLoading(true);
      setError(null);
      await saveGoals(data);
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
      return await getMyGoals();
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
