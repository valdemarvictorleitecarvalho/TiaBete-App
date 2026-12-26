import type { SupportContact } from "../@types";

// wa.me only takes digits with the country code. A Brazilian number with area code has 10 or 11 digits.
export function toWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length <= 11 ? `55${digits}` : digits;
}

export function buildEmergencyUrl(contact: SupportContact) {
  const message = `SOS! Estou precisando de ajuda com minha glicemia. Estou em: ${contact.address ? "casa/trabalho" : "uma emergência"}.`;
  return `https://wa.me/${toWhatsAppNumber(contact.phone)}?text=${encodeURIComponent(message)}`;
}
