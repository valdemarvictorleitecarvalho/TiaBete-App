import { MOCK_ACHIEVEMENTS } from "@features/community/components/achievements/@constants";
import type { Achievement } from "@features/community/components/achievements/@types";

export function getAchievementCatalog(): Achievement[] {
  return MOCK_ACHIEVEMENTS;
}
