import type { HomeGlucose } from "../../../hooks/@types";

export interface GlucoseCardProps {
  value: number;
  status: GlucoseStatus;
  source: HomeGlucose["source"];
  measuredAt?: string;
  className?: string;
}

export type GlucoseStatus = "normal" | "low" | "high";