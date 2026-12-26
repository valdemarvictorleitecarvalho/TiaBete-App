import { useMemo } from "react";
import type { MealImpactChartProps } from "../@types"; 

/**
 * One chart point per exact instant, ascending. Meals and doses at the same instant are summed.
 * Basal doses are left out. `mealInsulin` counts only the doses given for a meal.
 */
export function useMealImpactData({ glucoseData, insulinData, mealData }: MealImpactChartProps) {
  return useMemo(() => {
    const dataMap = new Map();

    glucoseData.forEach(g => {
        const timeKey = new Date(g.timestamp).getTime();
        dataMap.set(timeKey, { timestamp: timeKey, glucose: g.value });
    });

    mealData.forEach(m => {
        const timeKey = new Date(m.timestamp).getTime();
        const prev = dataMap.get(timeKey) || { timestamp: timeKey };
        
        dataMap.set(timeKey, { 
            ...prev, 
            carbs: (prev.carbs || 0) + m.carbs,
            protein: (prev.protein || 0) + m.protein,
            fat: (prev.fat || 0) + m.fat,
            fiber: (prev.fiber || 0) + m.fiber,
            calories: (prev.calories || 0) + m.calories
        });
    });

    insulinData.forEach(i => {
        if (i.type === 'basal') return;
        const timeKey = new Date(i.timestamp).getTime();
        const prev = dataMap.get(timeKey) || { timestamp: timeKey };
        dataMap.set(timeKey, { 
            ...prev, 
            insulin: (prev.insulin || 0) + i.units, 
            mealInsulin: (prev.mealInsulin || 0) + (i.reason === 'meal' ? i.units : 0),
            insulinType: i.reason 
        });
    });

    return Array.from(dataMap.values()).sort((a, b) => a.timestamp - b.timestamp);
  }, [glucoseData, insulinData, mealData]);
}