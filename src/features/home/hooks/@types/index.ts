export type HomeGlucose = {
  value: number;
  source: "sensor" | "manual";
  measuredAt?: string;
};