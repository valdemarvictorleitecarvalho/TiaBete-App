import type { Food } from "../@types";

export const calculateCalories = (food: Food, quantity: number) => {
  if (food.unit === "colheres de sopa") {
    // 1 colher ≈ 25g
    return Math.round((quantity * 25 * food.caloriesPer100g) / 100);
  }

  return Math.round((quantity * food.caloriesPer100g) / 100);
};

export const getStepByUnit = (unit: string) =>
  unit === "colheres de sopa" ? 1 : 50;