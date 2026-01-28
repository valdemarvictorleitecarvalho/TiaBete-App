import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Badge } from "@features/community/@types";
import { MOCK_ACHIEVEMENTS } from "@features/community/components/achievements/@constants";

export function formatTime(dateString: string) {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true, locale: ptBR });
  } catch (e) {
    console.log(e);
    return "recentemente";
  }
}

export function getFirstName(fullName: string) {
  if (!fullName) return 'Usuário';
  return fullName.trim().split(' ')[0];
}

const getBadgeColor = (tier: string): string => {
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

export const mapBadges = (badgeIds: string[] | null): Badge[] => {
  if (!badgeIds || !Array.isArray(badgeIds)) return [];

  return badgeIds
    .map(id => {
      const achievement = MOCK_ACHIEVEMENTS.find(a => a.id === id);
      if (!achievement) return null;

      return {
        icon: achievement.icon,
        color: getBadgeColor(achievement.tier),
        title: achievement.title,
        description: achievement.description
      };
    })
    .filter((b): b is Badge => b !== null);
};