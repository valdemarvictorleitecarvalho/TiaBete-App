import type { SavePantryDTO } from "@shared/services/onboarding/pantry/@types";
import { getMyPantry, savePantry } from "@shared/services/onboarding/pantry/pantry.service";
import { useState } from "react";

export function usePantry() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  async function save(data: SavePantryDTO) {
    try {
      setLoading(true);
      setError(null);
      await savePantry(data);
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
      return await getMyPantry();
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
