export interface SupportContact {
  id: string;
  name: string;
  phone: string;
  address: string;
}

export type NewSupportContact = Omit<SupportContact, "id">;
