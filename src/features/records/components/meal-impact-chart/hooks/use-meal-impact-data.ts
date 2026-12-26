import { useMemo } from "react";
import type { MealImpactChartProps } from "../@types"; 

/**
 * How far apart a meal dose and a meal may be logged and still belong together. Beauchamp et al.
 * (arXiv:2103.06708) pair each bolus with the closest meal within one hour before or after it,
 * and note that meal times typed by the patient are unreliable.
 */
const MEAL_DOSE_WINDOW_MS = 60 * 60 * 1000;

function nearestMealTime(time: number, mealTimes: number[]): number | undefined {
  const distance = (mealTime: number) => Math.abs(mealTime - time);
  return mealTimes
    .filter((mealTime) => distance(mealTime) <= MEAL_DOSE_WINDOW_MS)
    .sort((a, b) => distance(a) - distance(b))[0];
}

/**
 * One chart point per instant, ascending. A meal dose joins the closest meal within
 * `MEAL_DOSE_WINDOW_MS`; any other dose stays at its own time. Meals and doses on the same point
 * are summed. Basal doses are left out. `mealInsulin` counts only the doses given for a meal.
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

    const mealTimes = mealData.map(m => new Date(m.timestamp).getTime());

    insulinData.forEach(i => {
        if (i.type === 'basal') return;
        const givenAt = new Date(i.timestamp).getTime();
        const timeKey = i.reason === 'meal' ? nearestMealTime(givenAt, mealTimes) ?? givenAt : givenAt;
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