import { useMemo } from "react";
import type { RecordsTableProps, UnifiedRow } from "../@types";
import type { MealEntry, MealFoodItem } from "@features/records/@types";

/**
 * Merges the three kinds of record into one list, newest first. Meals sharing the exact
 * same timestamp become a single row with summed totals.
 */
export function useRecordsTable({ glucoseData, insulinData, mealData }: RecordsTableProps) {
  
  const unifiedData = useMemo(() => {
    
    const groupedMealsMap = mealData.reduce((acc, curr) => {
      const key = curr.timestamp;

      if (acc[key]) {
        acc[key].carbs += curr.carbs || 0;
        acc[key].protein += curr.protein || 0;
        acc[key].fat += curr.fat || 0;
        acc[key].fiber += curr.fiber || 0;
        acc[key].calories += curr.calories || 0;
        
        if (curr.description && !acc[key].description?.includes(curr.description)) {
            acc[key].description = acc[key].description 
              ? `${acc[key].description}, ${curr.description}`
              : curr.description;
        }

        if (curr.foods && curr.foods.length > 0) {
           acc[key].foods.push(...curr.foods);
        }
      } else {
        acc[key] = {
          ...curr,
          foods: curr.foods ? [...curr.foods] : [] 
        };
      }

      if (curr.food_name && !curr.foods) {
        const foodItem: MealFoodItem = {
          food_name: curr.food_name,
          grams: curr.grams || 0,
          portion_label: curr.portion_label || `${curr.grams}g`
        };
        acc[key].foods.push(foodItem);
      }

      return acc;
    }, {} as Record<string, MealEntry>);

    const groupedMealData = Object.values(groupedMealsMap);

    const combined: UnifiedRow[] = [
      ...glucoseData.map(g => ({ 
        id: `g-${g.id}`, 
        type: "glucose" as const, 
        originalTimestamp: g.timestamp, 
        timestamp: new Date(g.timestamp).getTime(), 
        data: g 
      })),
      ...insulinData.map(i => ({ 
        id: `i-${i.id}`, 
        type: "insulin" as const, 
        originalTimestamp: i.timestamp, 
        timestamp: new Date(i.timestamp).getTime(), 
        data: i 
      })),
      ...groupedMealData.map(m => ({ 
        id: `m-${m.id}`, 
        type: "meal" as const, 
        originalTimestamp: m.timestamp, 
        timestamp: new Date(m.timestamp).getTime(), 
        data: m 
      }))
    ];

    return combined.sort((a, b) => b.timestamp - a.timestamp);
  }, [glucoseData, insulinData, mealData]);

  return { unifiedData };
}