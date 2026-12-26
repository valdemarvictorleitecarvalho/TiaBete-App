export type HomeGlucose = {
  /** In mg/dL. */
  value: number;
  source: "sensor" | "manual";
  /** ISO 8601 instant. Absent when the sensor time could not be read. */
  measuredAt?: string;
};

export type GlucoseStatus = "normal" | "low" | "high";
