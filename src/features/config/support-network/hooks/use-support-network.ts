import { useState } from "react";
import type { SupportContact } from "./@types";

// wa.me only takes digits with the country code. A Brazilian number with area code has 10 or 11 digits.
function toWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length <= 11 ? `55${digits}` : digits;
}

export function useSupportNetwork() {
  const [contacts, setContacts] = useState<SupportContact[]>([]);

  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);

  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");

  const addContact = () => {
    if (!newName || !newPhone) return;
    
    setLoading(true);
    setTimeout(() => {
      const newContact: SupportContact = {
        id: Math.random().toString(36).substr(2, 9),
        name: newName,
        phone: newPhone, 
        address: newAddress,
      };

      setContacts((prev) => [...prev, newContact]);
      setNewName("");
      setNewPhone("");
      setNewAddress("");
      setIsAdding(false);
      setLoading(false);
    }, 500);
  };

  const removeContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const sendEmergencyMessage = (contact: SupportContact) => {
    const message = `SOS! Estou precisando de ajuda com minha glicemia. Estou em: ${contact.address ? "casa/trabalho" : "uma emergência"}.`;
    const url = `https://wa.me/${toWhatsAppNumber(contact.phone)}?text=${encodeURIComponent(message)}`;
    globalThis.open(url, "_blank");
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
    sendEmergencyMessage
  };
}