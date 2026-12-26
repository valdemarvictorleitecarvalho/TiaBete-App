import { getMySensor, saveSensor } from "@shared/services/onboarding/sensor/sensor.service";
import { useSaveLoad } from "./use-save-load";

export function useSensor() {
  return useSaveLoad(saveSensor, getMySensor);
}
