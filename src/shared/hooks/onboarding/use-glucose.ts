import { getMyGlucose, saveGlucose } from "@shared/services/onboarding/glucose/glucose.service";
import { useSaveLoad } from "./use-save-load";

export function useGlucose() {
  return useSaveLoad(saveGlucose, getMyGlucose);
}
