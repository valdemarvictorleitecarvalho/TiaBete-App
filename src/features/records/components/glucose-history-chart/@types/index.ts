import type { ChartDataPoint, RecordPeriod } from "@features/records/@types";

export type GlucoseHistoryChartProps = {
  data: ChartDataPoint[];
  period: RecordPeriod;
};