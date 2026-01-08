import type { Ingredients } from "@features/recipe-details/@types";

export type RecipeTabContentProps = {
  activeTab: "ingredients" | "preparation";
  ingredients: Ingredients;
  preparation: string;
};