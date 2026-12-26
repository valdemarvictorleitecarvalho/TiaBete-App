import { getMyGlucose } from "@shared/services/onboarding/glucose/glucose.service";
import { getMySensor } from "@shared/services/onboarding/sensor/sensor.service";
import { supabase } from "@shared/services/supabase";
import type { HomeGlucose } from "../@types";
import { describeReading, parseSensorTimestamp } from "../domain/describe-reading";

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
 * A sensor reading of unknown time counts as stale, as on the card, so only a manual reading
 * that is not stale replaces it.
 */
function isManualNewer(manual: HomeGlucose, sensor: HomeGlucose) {
  if (!sensor.measuredAt) return !describeReading(manual, Date.now()).stale;
  return !!manual.measuredAt && Date.parse(manual.measuredAt) > Date.parse(sensor.measuredAt);
}

/**
 * The most recently measured of the sensor reading and the latest typed by the user; the sensor
 * on a tie. Null when neither exists; throws if the manual read fails and there is no sensor one.
 */
export async function fetchCurrentGlucose(): Promise<HomeGlucose | null> {
  const [sensor, manual] = await Promise.all([
    fetchSensorGlucose(),
    fetchManualGlucose().then(
      (reading) => ({ reading, error: null }),
      (error: unknown) => ({ reading: null, error }),
    ),
  ]);

  if (!sensor) {
    if (manual.error) throw manual.error;
    return manual.reading;
  }

  return manual.reading && isManualNewer(manual.reading, sensor) ? manual.reading : sensor;
}
