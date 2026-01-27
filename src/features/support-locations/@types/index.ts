export interface SupportLocation {
  id: number;
  name: string;
  address: string;
  phone: string;
  distance: string;
  isPartner: boolean;
  type: "PHARMACY" | "HOSPITAL" | "CLINIC" | "NUTRITIONIST" | "OTHER";
  coupon?: string;
}