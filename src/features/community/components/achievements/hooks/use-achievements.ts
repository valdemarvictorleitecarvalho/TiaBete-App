import { useState, useEffect } from "react";
import { MOCK_ACHIEVEMENTS } from "../@constants";
import type { Achievement, Tier } from "../@types";
import { useAuth } from "@shared/hooks/use-auth";
import { supabase } from "@shared/services/supabase";

export function useAchievements() {
  const { user } = useAuth();
  
  // 1. CORREÇÃO: Inicializa o estado LIMPO (tudo false/locked)
  // Isso evita que o mock "pisque" com dados falsos antes do fetch real.
  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    return MOCK_ACHIEVEMENTS.map(a => ({
      ...a,
      isEquipped: false,
      isUnlocked: false 
    }));
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFreshUserData = async () => {
      if (!user) return;

      try {
        // Não setamos loading=true aqui de novo para evitar CLS (Layout Shift) se já estiver montado
        // mas mantemos o estado inicial loading=true no useState
        
        const { data: { user: freshUser }, error } = await supabase.auth.getUser();
        
        if (error || !freshUser) return;

        const meta = freshUser.user_metadata || {};
        const unlockedIds: string[] = meta.unlocked_badges || [];
        const equippedIds: string[] = meta.equipped_badges || [];

        // Agora sim atualizamos com os dados reais
        setAchievements(MOCK_ACHIEVEMENTS.map(ach => ({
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
      if (equippedCount >= 3) {
        return;
      }
      newAchievements[targetIndex] = { ...targetAch, isEquipped: true };
    }
    setAchievements(newAchievements);
    await persistEquippedBadges(newAchievements);
  };

  const getTierColor = (tier: Tier): string => {
    switch (tier) {
      case "IRON": return "#718096"; 
      case "BRONZE": return "#B7791F"; 
      case "SILVER": return "#A0AEC0"; 
      case "GOLD": return "#D69E2E";
      case "PLATINUM": return "#38B2AC"; 
      case "DIAMOND": return "#805AD5"; 
      case "MASTER": return "#E53E3E"; 
      case "UNIQUE": return "#02A0DB"; 
      default: return "#CBD5E0";
    }
  };

  const getTierLabel = (tier: Tier): string => {
    if (tier === "UNIQUE") return "Especial";
    return tier; 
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