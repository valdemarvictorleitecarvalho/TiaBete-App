import type { SupportContact } from "@features/config/support-network/hooks/@types";

export interface SupportNetworkCardProps {
  contact: SupportContact;
  onAlert: (contact: SupportContact) => void;
  onDelete: (id: string) => void;
  style?: React.CSSProperties;
}