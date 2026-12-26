import { supabase } from "@shared/services/supabase";
import type { NewSupportContact, SupportContact } from "../@types";

/**
 * Row level security limits every query to the contacts of the signed-in user,
 * and the owner column is filled by the database.
 */
const table = () => supabase.from("support_contacts");
const COLUMNS = "id, name, phone, address";

/** Oldest first. Like the other functions here, throws the Supabase error. */
export async function listContacts(): Promise<SupportContact[]> {
  const { data, error } = await table().select(COLUMNS).order("created_at");
  if (error) throw error;
  return data;
}

export async function addContact(contact: NewSupportContact): Promise<SupportContact> {
  const { data, error } = await table().insert(contact).select(COLUMNS).single();
  if (error) throw error;
  return data;
}

export async function removeContact(id: string) {
  const { error } = await table().delete().eq("id", id);
  if (error) throw error;
}
