import type { SupportLocation } from "@features/support-locations/@types";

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
