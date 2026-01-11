import type { InsulinRatioByTime } from "@shared/services/onboarding/insulin-ratio/@types";

export type InsulinRatioGeneralFormProps = {
  customByTime: boolean;
  onToggleCustom: () => void;
  timeRatios: InsulinRatioByTime[];
  onTimeRatioChange: (index: number, value: string) => void;
  singleRatio: string;
  onSingleRatioChange: (value: string) => void;
};