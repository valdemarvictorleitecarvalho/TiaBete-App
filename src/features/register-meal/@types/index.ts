export interface Food {
  id: string;
  name: string;
  image: string;
  unit: string;
  caloriesPerUnit: number; 
  carbsPerUnit: number;
  proteinPerUnit: number;
  fatPerUnit: number;
  fiberPerUnit: number;
}

export interface AddedFood extends Food {
  quantity: number;
  displayQuantity: string;
  totalCalories: number;
  totalCarbs: number;
  totalProtein: number;
  totalFat: number;
  totalFiber: number;
}