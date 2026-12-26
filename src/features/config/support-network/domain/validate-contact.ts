import type { NewSupportContact } from "../@types";

// 10 or 11 digits for Brazil with area code, up to 15 with the country code (E.164).
// The database holds the same rule.
function isValidPhone(phone: string) {
  const digits = phone.replace(/\D/g, "").length;
  return /^\+?[\d() .-]+$/.test(phone) && digits >= 10 && digits <= 15;
}

export function findContactProblem({ name, phone }: NewSupportContact): string | null {
  if (!name.trim()) return "Informe o nome do contato";
  if (!isValidPhone(phone.trim())) return "Informe um telefone com DDD, ou com o código do país";
  return null;
}
