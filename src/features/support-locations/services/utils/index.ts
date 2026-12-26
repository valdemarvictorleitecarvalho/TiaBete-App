import type { SupportLocation } from "@features/support-locations/@types";

/** Maps the Portuguese categories of the `support_locations` table; unknown ones become OTHER. */
export function mapCategoryToType(
  category: string
): SupportLocation["type"] {
  switch (category) {
    case "Farmácia":
      return "PHARMACY";
    case "Hospital":
      return "HOSPITAL";
    case "Clínica Especializada":
      return "CLINIC";
    case "Nutricionista":
      return "NUTRITIONIST";
    default:
      return "OTHER";
  }
}

/**
 * Value of a "contains `text`" `ilike` condition inside a PostgREST `or` filter, which supabase-js sends
 * as written. LIKE wildcards are escaped first, so they match themselves; the result is then double-quoted,
 * so commas and parentheses do not end the condition. PostgREST reads every `*` as `%` with no way to
 * escape it, so `*` is searched as `_` (any one character).
 */
export function toContainsFilterValue(text: string) {
  const literal = text.replace(/[\\%_]/g, "\\$&").replace(/\*/g, "_");
  const quoted = `%${literal}%`.replace(/[\\"]/g, "\\$&");
  return `"${quoted}"`;
}
