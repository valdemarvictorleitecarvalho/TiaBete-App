export interface GlucoseCardProps {
  value: number;
  status: GlucoseStatus;
  className?: string;
}

type GlucoseStatus = "normal" | "low" | "high";