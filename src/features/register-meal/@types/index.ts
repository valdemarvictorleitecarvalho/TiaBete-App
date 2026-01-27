export interface FoodPortion {
  id: string;
  label: string;
  grams: number;
  kind: "GRAM" | "UNIT";
}

export interface Food {
  id: string;
  name: string;
  image_url: string;
  calories: number; 
  carbs: number;
  protein: number;
  fat: number;
  fiber: number;
  portions: FoodPortion[];
}

export interface AddedFood extends Food {
  grams: number;             
  stepGrams: number;
  selectedPortionIndex: number;
  totalCalories: number;
  totalCarbs: number;
  totalProtein: number;
  totalFat: number;
  totalFiber: number;
}
