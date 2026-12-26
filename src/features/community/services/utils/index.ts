import type { Badge } from "@features/community/@types";
import { toBadges } from "@features/community/domain/badges";
import { getAchievementCatalog } from "../achievement-catalog";

export const mapBadges = (badgeIds: string[] | null): Badge[] =>
  toBadges(badgeIds, getAchievementCatalog());
