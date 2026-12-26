import type { Achievement } from "@features/community/components/achievements/@types";
import { supabase } from "@shared/services/supabase";
import type { AchievementProgressDB } from "./@types";
import { getAchievementCatalog } from "./achievement-catalog";

/** How many achievements a user can choose to show. */
export const MAX_EQUIPPED = 3;

/**
 * Catalog merged with the progress of the signed-in user. The database decides what is unlocked and
 * keeps which ones they chose to show, on their profile, where every member can see them.
 * Streaks and months are counted in the time zone of the browser.
 *
 * @throws if there is no user, the query fails or a catalog id has no progress row.
 */
export async function getAchievements(): Promise<Achievement[]> {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw userError ?? new Error("Usuário não autenticado");

  const { data, error } = await supabase.rpc("get_achievements", {
    time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  if (error) throw error;
  const rows: AchievementProgressDB[] = data;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("badges")
    .eq("id", user.id)
    .single();
  if (profileError) throw profileError;
  const equippedIds: string[] = profile?.badges ?? [];

  return getAchievementCatalog().map((definition) => {
    const row = rows.find((r) => r.achievement_id === definition.id);
    if (!row) throw new Error(`No progress for the achievement ${definition.id}`);

    return {
      ...definition,
      currentProgress: row.progress,
      maxProgress: row.goal,
      isUnlocked: row.is_unlocked,
      isEquipped: equippedIds.includes(definition.id),
    };
  });
}

/**
 * Saves the badges to show next to the user's name.
 *
 * @throws if the database refuses them (more than `MAX_EQUIPPED`, or one still locked) or cannot be reached.
 */
export async function saveShownBadges(badgeIds: string[]) {
  const { error } = await supabase.rpc("set_shown_badges", {
    badge_ids: badgeIds,
    time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  if (error) throw error;
}
