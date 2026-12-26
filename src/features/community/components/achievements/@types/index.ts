import type { IconProps } from "@phosphor-icons/react";

export type Tier = "IRON" | "BRONZE" | "SILVER" | "GOLD" | "PLATINUM" | "DIAMOND" | "MASTER" | "UNIQUE";

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  tier: Tier;
  icon: React.ComponentType<IconProps>;
  /** Given by the TiaBete team, not computed from usage. */
  isGranted?: boolean;
}

export interface Achievement extends AchievementDefinition {
  currentProgress: number;
  maxProgress: number;
  isEquipped: boolean;
  isUnlocked: boolean;
}
