import { getMyGoals, saveGoals } from "@shared/services/onboarding/goals/goals.service";
import { useSaveLoad } from "./use-save-load";

export function useGoals() {
  return useSaveLoad(saveGoals, getMyGoals);
}
