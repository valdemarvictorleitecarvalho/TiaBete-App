import type { AddedFood } from "@features/register-meal/@types";

export interface AddedFoodListProps {
  foods: AddedFood[];
  onUpdateQuantity: (id: string, delta: number) => void;
  totalCalories: number;
  onRegister: () => void;
  loading: boolean;   
}