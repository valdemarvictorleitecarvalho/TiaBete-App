import { useState, useEffect } from "react";
import type { Achievement } from "../@types";
import { getTierColor, getTierLabel } from "@features/community/domain/tier";
import { getAchievementCatalog } from "@features/community/services/achievement-catalog";
import { useAuth } from "@shared/hooks/use-auth";
import { supabase } from "@shared/services/supabase";

export function useAchievements() {
  const { user } = useAuth();
  
  const [achievements, setAchievements] = useState<Achievement[]>(getAchievementCatalog);
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFreshUserData = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const { data: { user: freshUser }, error } = await supabase.auth.getUser();
        
        if (error || !freshUser) return;

        const meta = freshUser.user_metadata || {};
        const unlockedIds: string[] = meta.unlocked_badges || [];
        const equippedIds: string[] = meta.equipped_badges || [];

        setAchievements(getAchievementCatalog().map(ach => ({
          ...ach,
          isUnlocked: unlockedIds.includes(ach.id),
          isEquipped: equippedIds.includes(ach.id)
        })));

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchFreshUserData();
  }, [user]);

  const equippedCount = achievements.filter(a => a.isEquipped).length;

  const persistEquippedBadges = async (newAchievements: Achievement[]) => {
    const equippedIds = newAchievements.filter(a => a.isEquipped).map(a => a.id);
    try {
      await supabase.auth.updateUser({ data: { equipped_badges: equippedIds } });
    } catch (err) {
      console.error(err);
    }
  };

  const toggleEquip = async (id: string) => {
    const targetAch = achievements.find(a => a.id === id);
    if (!targetAch?.isUnlocked) return;

    const newAchievements = [...achievements];
    const targetIndex = newAchievements.findIndex(a => a.id === id);

    if (targetAch.isEquipped) {
      newAchievements[targetIndex] = { ...targetAch, isEquipped: false };
    } else {
      if (equippedCount >= 3) return;
      newAchievements[targetIndex] = { ...targetAch, isEquipped: true };
    }
    setAchievements(newAchievements);
    await persistEquippedBadges(newAchievements);
  };

  return {
    achievements,
    toggleEquip,
    loading, 
    getTierColor,
    getTierLabel,
    equippedCount
  };
}