export interface Food {
  id: string;
  name: string;
  image: string;
  unit: string;
  caloriesPer100g: number;
}

export interface AddedFood extends Food {
  quantity: number;
  displayQuantity: string;
  calories: number;
}