import { useState, useEffect, useRef } from "react";
import type { Achievement } from "../@types";
import { getTierColor, getTierLabel } from "@features/community/domain/tier";
import { getAchievements, MAX_EQUIPPED, saveShownBadges } from "@features/community/services/get-achievements";
import { useAuth } from "@shared/hooks/use-auth";

/**
 * Achievements of the signed-in user and the choice of which to show (at most `MAX_EQUIPPED`).
 * The choice is saved optimistically, and restored if the save fails.
 */
export function useAchievements() {
  const { user } = useAuth();
  const userId = user?.id;

  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  // One save at a time: restoring a failed one must not undo a later choice.
  const savingRef = useRef(false);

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

    void load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const equippedCount = achievements.filter(a => a.isEquipped).length;

  const toggleEquip = async (id: string) => {
    const targetAch = achievements.find(a => a.id === id);
    if (!targetAch?.isUnlocked || savingRef.current) return;

    const beforeToggle = achievements;
    const newAchievements = [...achievements];
    const targetIndex = newAchievements.findIndex(a => a.id === id);

    if (targetAch.isEquipped) {
      newAchievements[targetIndex] = { ...targetAch, isEquipped: false };
    } else {
      if (equippedCount >= MAX_EQUIPPED) return;
      newAchievements[targetIndex] = { ...targetAch, isEquipped: true };
    }
    savingRef.current = true;
    setSaveFailed(false);
    setAchievements(newAchievements);
    try {
      await saveShownBadges(newAchievements.filter(a => a.isEquipped).map(a => a.id));
    } catch (err) {
      console.error(err);
      setAchievements(beforeToggle);
      setSaveFailed(true);
    } finally {
      savingRef.current = false;
    }
  };

  return {
    achievements,
    toggleEquip,
    loading,
    hasError,
    saveFailed,
    getTierColor,
    getTierLabel,
    equippedCount
  };
}