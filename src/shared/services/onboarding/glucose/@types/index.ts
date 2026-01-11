export type SaveGlucoseDTO = {
  value: number;
  measuredAt?: string;
};

export type Glucose = {
  id: string;
  value: number;
  measured_at: string;
};
