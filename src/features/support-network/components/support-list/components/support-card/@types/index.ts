import type { SupportLocation } from "@features/support-network/@types";

export interface SupportCardProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  location: SupportLocation;
  style?: React.CSSProperties;
}
