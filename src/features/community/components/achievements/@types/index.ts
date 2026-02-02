import type { IconProps } from "@phosphor-icons/react";

export type Tier = "IRON" | "BRONZE" | "SILVER" | "GOLD" | "PLATINUM" | "DIAMOND" | "MASTER" | "UNIQUE";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  tier: Tier;
  currentProgress: number;
  maxProgress: number; 
  icon: React.ComponentType<IconProps>;
  isEquipped: boolean;
  isUnlocked: boolean;
}