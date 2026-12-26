export type SaveGlucoseDTO = {
  /** mg/dL. */
  value: number;
  /** ISO 8601. Defaults to the time of saving. */
  measuredAt?: string;
};

export type Glucose = {
  id: string;
  /** mg/dL. */
  value: number;
  measured_at: string;
};
