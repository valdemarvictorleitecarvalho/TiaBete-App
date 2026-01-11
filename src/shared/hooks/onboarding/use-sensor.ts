import type { SaveSensorDTO } from "@shared/services/onboarding/sensor/@types";
import { getMySensor, saveSensor } from "@shared/services/onboarding/sensor/sensor.service";
import { useState } from "react";

export function useSensor() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  async function save(data: SaveSensorDTO) {
    try {
      setLoading(true);
      setError(null);
      await saveSensor(data);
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
      return await getMySensor();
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
