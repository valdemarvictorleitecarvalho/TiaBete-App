import type { Achievement } from "@features/community/components/achievements/@types";
import { supabase } from "@shared/services/supabase";
import type { AchievementProgressDB } from "./@types";
import { getAchievementCatalog } from "./achievement-catalog";

/** How many achievements a user can choose to show. */
export const MAX_EQUIPPED = 3;

/**
 * Catalog merged with the progress of the signed-in user. The database decides what is unlocked;
 * the auth metadata, which the user can write, only says which ones they chose to show.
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

  const chosen: unknown = user.user_metadata?.equipped_badges;
  const equippedIds = rows
    .filter((row) => row.is_unlocked && Array.isArray(chosen) && chosen.includes(row.achievement_id))
    .map((row) => row.achievement_id)
    .slice(0, MAX_EQUIPPED);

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
