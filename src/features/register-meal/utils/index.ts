export function getStepByUnit(unit: string): number {
  if (unit === "g" || unit === "ml") return 50;
  return 1; 
}

export function calculateMacro(baseValue: number, quantity: number, unit: string): number {
  if (unit === "g" || unit === "ml") {
    return (baseValue / 100) * quantity;
  }
  return baseValue * quantity;
}

export function fmt(num: number): number {
    return Math.round(num * 10) / 10;
}

export function formatDisplay(qty: number, unit: string) {
    return unit === "g" || unit === "ml" ? `${qty}g` : `${qty} ${unit}`;
}