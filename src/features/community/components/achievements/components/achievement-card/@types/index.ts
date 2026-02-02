import type { Achievement } from "../../../@types";

export interface AchievementCardProps {
  achievement: Achievement;
  onToggle: () => void;
  color: string;
  tierLabel: string;
  index: number; 
}