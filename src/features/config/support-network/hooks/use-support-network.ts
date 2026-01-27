import { useState } from "react";
import type { SupportContact } from "./@types";

export function useSupportNetwork() {
  const [contacts, setContacts] = useState<SupportContact[]>([
    {
      id: "1",
      name: "Mãe",
      phone: "(11) 99999-9999",
      address: "Rua das Flores, 123",
    },
    {
      id: "2",
      name: "Dr. João (Endócrino)",
      phone: "(11) 98888-8888",
      address: "Av. Paulista, 1000 - Sala 4",
    },
  ]);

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
    const url = `https://wa.me/${contact.phone}?text=${encodeURIComponent(message)}`;
    globalThis.open(url, "_blank");
  };

  const alertAll = () => {
    if (contacts.length === 0) return;
    
    const names = contacts.map(c => c.name).join(", ");
    console.log(`🚨 MOCK: Mensagem de emergência enviada para: ${names}`);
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
    sendEmergencyMessage,
    alertAll
  };
}