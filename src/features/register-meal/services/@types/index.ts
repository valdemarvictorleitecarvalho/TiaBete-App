import type { AddedFood } from "@features/register-meal/@types";

export interface RegisterMealDTO {
  items: AddedFood[];
}

export type FoodPortionRow = {
  id: string;
  label: string;
  grams: number | string;
};
