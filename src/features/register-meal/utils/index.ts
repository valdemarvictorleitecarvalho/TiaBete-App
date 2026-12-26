import type { Food } from "../@types";

export function calculateTotals(food: Food, grams: number) {
  const factor = grams / 100;

  return {
    totalCalories: Math.round(food.calories * factor),
    totalCarbs: +(food.carbs * factor).toFixed(1),
    totalProtein: +(food.protein * factor).toFixed(1),
    totalFat: +(food.fat * factor).toFixed(1),
    totalFiber: +(food.fiber * factor).toFixed(1),
  };
}

export function inferKind(label: string): "GRAM" | "UNIT" {
  return /^\d+\s*g$/.test(label) ? "GRAM" : "UNIT";
}

export function pluralize(label: string, amount: number) {
  if (amount === 1) return label;

  const parts = label.split(" ");
  const head = parts[0];           
  const tail = parts.slice(1);     

  const pluralHead = pluralizeWord(head);

  return [pluralHead, ...tail].join(" ");
}

function pluralizeWord(word: string) {
  if (word.endsWith("ão")) return word.replace(/ão$/, "ões");
  if (word.endsWith("m")) return word.replace(/m$/, "ns");
  if (word.endsWith("r") || word.endsWith("z")) return `${word}es`;
  if (word.endsWith("s")) return word; 
  return `${word}s`;
}
