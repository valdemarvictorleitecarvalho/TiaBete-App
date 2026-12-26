import type { Badge } from "../@types";
import type { AchievementDefinition } from "../components/achievements/@types";
import { getTierColor } from "./tier";

/** Ids that are not in the catalog are dropped. */
export function toBadges(badgeIds: string[] | null, catalog: AchievementDefinition[]): Badge[] {
  if (!badgeIds || !Array.isArray(badgeIds)) return [];

  return badgeIds
    .map(id => {
      const achievement = catalog.find(a => a.id === id);
      if (!achievement) return null;

      return {
        icon: achievement.icon,
        color: getTierColor(achievement.tier),
        title: achievement.title,
        description: achievement.description
      };
    })
    .filter((b): b is Badge => b !== null);
}
