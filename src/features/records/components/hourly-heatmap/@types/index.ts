import type { GlucoseEntry, RecordPeriod } from "@features/records/@types";

export type HourlyHeatmapProps = {
  data: GlucoseEntry[];
  period: RecordPeriod; 
};

export type GlucoseRecord = {
  value: number;
  timestamp: string | Date; 
};