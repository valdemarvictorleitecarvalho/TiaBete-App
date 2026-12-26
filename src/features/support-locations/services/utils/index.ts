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
