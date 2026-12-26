export type InsulinRatioByTime = {
  /** Meal name, one of `InsulinRatioMeals`. */
  label: string;
  /** Grams of carbohydrate covered by 1 unit, as typed. */
  value: string;
};

export type SaveInsulinRatioDTO = {
  customByTime: boolean;
  /** One entry per meal, or a single ratio for the whole day. */
  ratios: InsulinRatioByTime[] | { value: string };
};
