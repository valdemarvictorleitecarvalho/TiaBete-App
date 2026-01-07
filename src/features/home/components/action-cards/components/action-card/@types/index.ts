import type { ReactNode } from "react";

export interface ActionCardProps {
  icon: ReactNode;
  label: string;
  onClick: () => void;
}