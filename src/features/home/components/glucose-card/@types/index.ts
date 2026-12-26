import type { GlucoseStatus, HomeGlucose } from "../../../@types";

export interface GlucoseCardProps {
  value: number;
  status: GlucoseStatus;
  source: HomeGlucose["source"];
  measuredAt?: string;
  className?: string;
}
