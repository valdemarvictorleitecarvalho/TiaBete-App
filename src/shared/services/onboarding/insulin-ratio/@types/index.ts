export type InsulinRatioByTime = {
  label: string;
  value: string;
};

export type SaveInsulinRatioDTO = {
  customByTime: boolean;
  ratios: InsulinRatioByTime[] | { value: string };
};
