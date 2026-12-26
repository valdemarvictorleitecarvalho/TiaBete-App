import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

/** Relative time in Portuguese. Falls back to "recentemente" for a date that cannot be parsed. */
export function formatTime(dateString: string) {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true, locale: ptBR });
  } catch (e) {
    console.log(e);
    return "recentemente";
  }
}

export function getFirstName(fullName: string) {
  if (!fullName) return 'Usuário';
  return fullName.trim().split(' ')[0];
}
