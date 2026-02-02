import type { Badge } from "@features/community/@types";

export interface BadgeWithTooltipProps {
  badge: Badge;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}