export interface SupportLocation {
  id: number;
  name: string;
  address: string;
  phone: string;
  /** Text ready to show; "--" while the database has no distance. */
  distance: string;
  isPartner: boolean;
  type: "PHARMACY" | "HOSPITAL" | "CLINIC" | "NUTRITIONIST" | "OTHER";
  coupon?: string;
}