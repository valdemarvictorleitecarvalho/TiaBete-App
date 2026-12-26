/** A way of measuring a food. */
export interface FoodPortion {
  id: string;
  label: string;
  /** Weight of one portion, also the step of the +/- buttons. */
  grams: number;
  /** "GRAM" labels are a plain weight and are shown in grams; "UNIT" ones are counted. */
  kind: "GRAM" | "UNIT";
}

export interface Food {
  id: string;
  name: string;
  image_url: string;
  /** Per 100 g, like the other nutrients: kcal here, grams for the rest. */
  calories: number; 
  carbs: number;
  protein: number;
  fat: number;
  fiber: number;
  portions: FoodPortion[];
}

export interface AddedFood extends Food {
  /** Total amount added. */
  grams: number;             
  stepGrams: number;
  selectedPortionIndex: number;
  /** Totals for `grams`: kcal here, grams for the rest. */
  totalCalories: number;
  totalCarbs: number;
  totalProtein: number;
  totalFat: number;
  totalFiber: number;
}
