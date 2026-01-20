import type { RecordPeriod } from "@features/records/@types";

export type RecordControlsProps = {
  period: RecordPeriod;
  setPeriod: (p: RecordPeriod) => void;
  date: Date;
  setDate: (d: Date) => void;
};