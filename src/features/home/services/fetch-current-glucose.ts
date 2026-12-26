import { getMyGlucose } from "@shared/services/onboarding/glucose/glucose.service";
import { getMySensor } from "@shared/services/onboarding/sensor/sensor.service";
import { supabase } from "@shared/services/supabase";
import type { HomeGlucose } from "../@types";
import { parseSensorTimestamp } from "../domain/describe-reading";

/** A sensor failure is not fatal: the caller still gets the manual reading. */
async function fetchSensorGlucose(): Promise<HomeGlucose | null> {
  try {
    const sensor = await getMySensor();
    if (!sensor?.email) return null;

    const { data, error } = await supabase.functions.invoke("libre-reader", { method: "POST" });

    if (error) {
      console.error("Erro na Edge Function:", error);
    } else if (data && typeof data.value === "number") {
      console.log("Valor encontrado no Sensor:", data.value);
      return { value: data.value, source: "sensor", measuredAt: parseSensorTimestamp(data.date) };
    }
  } catch (err) {
    console.error("Erro ao processar sensor:", err);
  }
  return null;
}

async function fetchManualGlucose(): Promise<HomeGlucose | null> {
  const latest = (await getMyGlucose())?.[0];
  if (!latest || latest.value === null) return null;

  return { value: latest.value, source: "manual", measuredAt: latest.measured_at };
}

/**
 * The sensor reading when there is one, otherwise the latest typed by the user. The sensor
 * wins without comparing times. Null when neither exists; throws if the manual read fails.
 */
export async function fetchCurrentGlucose(): Promise<HomeGlucose | null> {
  return (await fetchSensorGlucose()) ?? (await fetchManualGlucose());
}
