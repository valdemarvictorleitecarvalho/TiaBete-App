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
  matchPercentage: number; 
  ingredients?: Record<string, string[]>; 
  preparation?: string;
}