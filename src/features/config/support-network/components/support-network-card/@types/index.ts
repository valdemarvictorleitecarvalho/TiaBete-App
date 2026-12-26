import type { SupportContact } from "@features/config/support-network/@types";

export interface SupportNetworkCardProps {
  contact: SupportContact;
  onAlert: (contact: SupportContact) => void;
  onDelete: (id: string) => void;
  style?: React.CSSProperties;
}