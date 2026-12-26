export type HomeGlucose = {
  value: number;
  source: "sensor" | "manual";
  measuredAt?: string;
};

export type GlucoseStatus = "normal" | "low" | "high";
