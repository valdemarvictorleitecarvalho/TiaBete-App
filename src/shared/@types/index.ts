export interface Recipe {
  id: string;
  title: string; 
  image: string;
  description?: string;
  calories: number;
  carbs: number;
  protein: number;
  /** Null when the recipe source does not inform it: unknown, not zero. */
  fat: number | null;
  fiber: number | null;
  /** Share of the recipe's pantry-tracked ingredients the user has, 0 to 100. 0 in recipe details. */
  matchPercentage: number; 
  /** Lines of "quantity name", grouped by section key. */
  ingredients?: Record<string, string[]>; 
  preparation?: string;
}