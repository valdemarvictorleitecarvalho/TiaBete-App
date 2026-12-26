import type { SupportContact } from "../@types";

/** Without a "+", zeros before the area code are a dialing prefix ("083 ..."), not part of the number. */
export function toPhoneDigits(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return phone.trim().startsWith("+") ? digits : digits.replace(/^0+/, "");
}

/**
 * wa.me only takes digits with the country code. A Brazilian number with area code has 10 or 11 digits,
 * unless a leading "+" says the country code is already there.
 */
export function toWhatsAppNumber(phone: string) {
  const digits = toPhoneDigits(phone);
  const hasCountryCode = phone.trim().startsWith("+") || digits.length > 11;
  return hasCountryCode ? digits : `55${digits}`;
}

/**
 * wa.me link with the SOS text. It says nothing about where the user is: the app does not know,
 * and the address of a contact is the contact's, not the user's.
 */
export function buildEmergencyUrl(contact: SupportContact) {
  const message = "SOS! Estou precisando de ajuda com minha glicemia.";
  return `https://wa.me/${toWhatsAppNumber(contact.phone)}?text=${encodeURIComponent(message)}`;
}
