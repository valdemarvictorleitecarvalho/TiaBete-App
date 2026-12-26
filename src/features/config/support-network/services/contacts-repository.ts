import type { SupportContact } from "../@types";

/** In memory and one per screen: contacts are lost when the user leaves it. */
export function createContactsRepository() {
  let contacts: SupportContact[] = [];

  return {
    list: (): SupportContact[] => contacts,
    add(contact: Omit<SupportContact, "id">) {
      contacts = [...contacts, { id: Math.random().toString(36).substr(2, 9), ...contact }];
    },
    remove(id: string) {
      contacts = contacts.filter((c) => c.id !== id);
    },
  };
}
