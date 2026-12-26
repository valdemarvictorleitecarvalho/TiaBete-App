/** Unknown tiers get a neutral grey. */
export function getTierColor(tier: string): string {
  switch (tier) {
    case "IRON": return "#718096";
    case "BRONZE": return "#B7791F";
    case "SILVER": return "#A0AEC0";
    case "GOLD": return "#D69E2E";
    case "PLATINUM": return "#38B2AC";
    case "DIAMOND": return "#805AD5";
    case "MASTER": return "#E53E3E";
    case "UNIQUE": return "#02A0DB";
    default: return "#CBD5E0";
  }
}

export function getTierLabel(tier: string): string {
  if (tier === "UNIQUE") return "Especial";
  return tier;
}
