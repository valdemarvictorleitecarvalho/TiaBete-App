import { useState } from "react";

/**
 * Adds `loading` and `error` state around a save and a load request.
 * `save` and `load` still reject on failure, so the caller must catch.
 */
export function useSaveLoad<Data, Stored>(
  saveData: (data: Data) => Promise<void>,
  loadData: () => Promise<Stored>,
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  async function run<Result>(request: () => Promise<Result>) {
    try {
      setLoading(true);
      setError(null);
      return await request();
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return {
    save: (data: Data) => run(() => saveData(data)),
    load: () => run(loadData),
    loading,
    error,
  };
}
