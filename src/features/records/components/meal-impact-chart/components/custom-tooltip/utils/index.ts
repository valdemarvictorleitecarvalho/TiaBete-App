export function normalizeDate(label: unknown): Date | null {
  if (label instanceof Date) {
    return label;
  }

  if (typeof label === "number" || typeof label === "string") {
    const date = new Date(label);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  return null;
}