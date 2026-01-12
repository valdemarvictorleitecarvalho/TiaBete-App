export interface GlucoseCardProps {
  value: number;
  status: GlucoseStatus;
  className?: string;
}

export type GlucoseStatus = "normal" | "low" | "high";