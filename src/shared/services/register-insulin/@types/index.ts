export type InsulinType = "basal" | "rapid" | "mixed";
export type InsulinReason = "meal" | "correction" | "other";

export interface RegisterInsulinDTO {
  units: number;
  type: InsulinType;
  reason: InsulinReason;
  date: Date; 
}
