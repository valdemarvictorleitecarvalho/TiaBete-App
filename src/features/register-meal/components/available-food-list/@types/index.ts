import type { Food } from "@features/register-meal/@types";

export interface AvailableFoodListProps {
  foods: Food[];
  onAddFood: (food: Food) => void;
}