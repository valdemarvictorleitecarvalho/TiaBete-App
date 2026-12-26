export type InsulinType = "basal" | "rapid" | "mixed";
export type InsulinReason = "meal" | "correction" | "other";

export interface RegisterInsulinDTO {
  /** Insulin units (IU). */
  units: number;
  type: InsulinType;
  reason: InsulinReason;
  /** When the insulin was applied. */
  date: Date; 
}
