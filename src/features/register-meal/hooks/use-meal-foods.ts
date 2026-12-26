import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Food, AddedFood } from "../@types";
import { searchFoods, saveMeal } from "@features/register-meal/services/register-meal.service";
import { calculateTotals } from "../utils";

export function useMealFoods() {
  const navigate = useNavigate();

  const [dbFoods, setDbFoods] = useState<Food[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [addedFoods, setAddedFoods] = useState<AddedFood[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    searchFoods("").then(setDbFoods);
  }, []);

  const addFood = (food: Food) => {
    const portionIndex = 0;
    const portion = food.portions[portionIndex];

    const grams = portion.grams;

    setAddedFoods(prev => [
      ...prev,
      {
        ...food,
        grams,
        stepGrams: portion.grams,
        selectedPortionIndex: portionIndex,
        ...calculateTotals(food, grams),
      }
    ]);
  };

  const updateGrams = (id: string, delta: number) => {
    setAddedFoods(prev =>
      prev.map(food => {
        if (food.id !== id) return food;

        const newGrams = food.grams + delta * food.stepGrams;
        if (newGrams <= 0) return food;

        return {
          ...food,
          grams: newGrams,
          ...calculateTotals(food, newGrams),
        };
      })
    );
  };

  const cyclePortion = (id: string) => {
    setAddedFoods(prev =>
      prev.map(food => {
        if (food.id !== id) return food;

        const nextIndex =
          (food.selectedPortionIndex + 1) % food.portions.length;

        const portion = food.portions[nextIndex];

        const shouldReset = portion.kind !== "GRAM";

        const newGrams = shouldReset
          ? portion.grams
          : food.grams;

        return {
          ...food,
          selectedPortionIndex: nextIndex,
          stepGrams: portion.grams,
          grams: newGrams,
          ...calculateTotals(food, newGrams),
        };
      })
    );
  };

  const registerMeal = async () => {
    setSaving(true);
    await saveMeal({ items: addedFoods });
    navigate("/records");
  };

  const totalCalories = useMemo(
    () => addedFoods.reduce((acc, f) => acc + f.totalCalories, 0),
    [addedFoods]
  );

  return {
    dbFoods,
    searchQuery,
    setSearchQuery,
    addedFoods,
    addFood,
    updateGrams,
    cyclePortion,
    registerMeal,
    saving,
    totalCalories
  };
}
