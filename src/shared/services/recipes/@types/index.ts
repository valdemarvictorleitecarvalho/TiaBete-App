/** Row returned by the `get_smart_recipes` RPC. */
export type SmartRecipeRow = {
  id: string;
  title: string;
  image_url: string;
  calories: number | string;
  carbs: number | string;
  protein: number | string;
  fat: number | string | null;
  fiber: number | string | null;
  match_percentage: number;
};

export type RecipeIngredientRow = {
  name: string;
  quantity: string;
  /** Never null in the database, where it defaults to "main". */
  section: string;
};