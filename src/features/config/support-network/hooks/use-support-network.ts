import { useEffect, useRef, useState } from "react";
import type { SupportContact } from "../@types";
import { findContactProblem } from "../domain/validate-contact";
import { addContact, listContacts, removeContact } from "../services/contacts-repository";
import { notifyContact } from "../services/notify-contact";

const LOAD_ERROR = "Não foi possível carregar os contatos";

/**
 * Emergency contacts of the signed-in user. Nothing is optimistic: the list only changes after the
 * database confirms.
 */
export function useSupportNetwork() {
  const [contacts, setContacts] = useState<SupportContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  // State only updates on the next render, too late to stop a double tap.
  const savingRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setContacts(await listContacts());
      } catch {
        setError(LOAD_ERROR);
        setLoadFailed(true);
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, []);

  const openForm = () => {
    setError(null);
    setIsAdding(true);
  };

  const closeForm = () => {
    setError(loadFailed ? LOAD_ERROR : null);
    setIsAdding(false);
  };

  const add = async () => {
    if (savingRef.current) return;

    const contact = { name: newName.trim(), phone: newPhone.trim(), address: newAddress.trim() };
    const problem = findContactProblem(contact);
    setError(problem);
    if (problem) return;

    try {
      savingRef.current = true;
      setSaving(true);
      const saved = await addContact(contact);
      setContacts((current) => [...current, saved]);
      setNewName("");
      setNewPhone("");
      setNewAddress("");
      closeForm();
    } catch {
      setError("Não foi possível salvar o contato");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      setError(null);
      await removeContact(id);
      setContacts((current) => current.filter((contact) => contact.id !== id));
    } catch {
      setError("Não foi possível remover o contato");
    }
  };

  return {
    contacts,
    loading,
    loadFailed,
    isAdding,
    openForm,
    closeForm,
    saving,
    error,
    formState: {
      newName, setNewName,
      newPhone, setNewPhone,
      newAddress, setNewAddress
    },
    addContact: add,
    removeContact: remove,
    sendEmergencyMessage: notifyContact
  };
}
