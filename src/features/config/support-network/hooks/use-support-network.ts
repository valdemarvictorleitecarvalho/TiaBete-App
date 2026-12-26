import { useState } from "react";
import type { SupportContact } from "../@types";
import { createContactsRepository } from "../services/contacts-repository";
import { notifyContact } from "../services/notify-contact";

export function useSupportNetwork() {
  const [contactsRepository] = useState(createContactsRepository);
  const [contacts, setContacts] = useState<SupportContact[]>(contactsRepository.list);

  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);

  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");

  const addContact = () => {
    if (!newName || !newPhone) return;
    
    setLoading(true);
    setTimeout(() => {
      contactsRepository.add({ name: newName, phone: newPhone, address: newAddress });
      setContacts(contactsRepository.list());
      setNewName("");
      setNewPhone("");
      setNewAddress("");
      setIsAdding(false);
      setLoading(false);
    }, 500);
  };

  const removeContact = (id: string) => {
    contactsRepository.remove(id);
    setContacts(contactsRepository.list());
  };

  return {
    contacts,
    isAdding,
    setIsAdding,
    loading,
    formState: {
      newName, setNewName,
      newPhone, setNewPhone,
      newAddress, setNewAddress
    },
    addContact,
    removeContact,
    sendEmergencyMessage: notifyContact
  };
}