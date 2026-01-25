import type { SupportLocation } from "@features/support-locations/@types";

export interface SupportCardProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  location: SupportLocation;
  style?: React.CSSProperties;
}
