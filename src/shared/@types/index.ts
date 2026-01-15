export interface Recipe {
  id: string;
  title: string; 
  image: string;
  description?: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;   
  fiber: number; 
  matchPercentage: number; 
  ingredients?: Record<string, string[]>; 
  preparation?: string;
}