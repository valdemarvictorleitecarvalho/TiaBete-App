import { useState, useEffect } from "react";
import type { Achievement } from "../@types";
import { getTierColor, getTierLabel } from "@features/community/domain/tier";
import { getAchievements, MAX_EQUIPPED } from "@features/community/services/get-achievements";
import { useAuth } from "@shared/hooks/use-auth";
import { supabase } from "@shared/services/supabase";

export function useAchievements() {
  const { user } = useAuth();
  const userId = user?.id;

  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // By id: choosing a badge changes the user object, and that must not load everything again.
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        const next = await getAchievements();
        if (!cancelled) {
          setAchievements(next);
          setHasError(false);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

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
      if (equippedCount >= MAX_EQUIPPED) return;
      newAchievements[targetIndex] = { ...targetAch, isEquipped: true };
    }
    setAchievements(newAchievements);
    await persistEquippedBadges(newAchievements);
  };

  return {
    achievements,
    toggleEquip,
    loading,
    hasError,
    getTierColor,
    getTierLabel,
    equippedCount
  };
}