import { ACHIEVEMENTS } from "@features/community/components/achievements/@constants";
import type { AchievementDefinition } from "@features/community/components/achievements/@types";

export function getAchievementCatalog(): AchievementDefinition[] {
  return ACHIEVEMENTS;
}
