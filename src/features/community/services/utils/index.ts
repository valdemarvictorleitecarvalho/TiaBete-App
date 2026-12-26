import { supabase } from "@shared/services/supabase";
import type { Badge } from "@features/community/@types";
import { toBadges } from "@features/community/domain/badges";
import { getAchievementCatalog } from "../achievement-catalog";

export const mapBadges = (badgeIds: string[] | null): Badge[] =>
  toBadges(badgeIds, getAchievementCatalog());

/** The database stores a Google URL or the path of a file in the avatars bucket, already checked. */
export function toAvatarUrl(stored: string | null): string {
  if (!stored) return "";
  if (stored.startsWith("https://")) return stored;
  return supabase.storage.from("avatars").getPublicUrl(stored).data.publicUrl;
}
