import { useMemo, useState } from "react";
import type { Food, AddedFood } from "../@types";
import { calculateCalories, getStepByUnit } from "../utils";
import { availableFoods } from "../@constants";

export function useMealFoods() {
  const [searchQuery, setSearchQuery] = useState("");
  const [addedFoods, setAddedFoods] = useState<AddedFood[]>([]);

  const filteredFoods = useMemo(() => {
    return availableFoods.filter(
      (food) =>
        food.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !addedFoods.some((added) => added.id === food.id)
    );
  }, [searchQuery, addedFoods]);

  const noResults = useMemo(() => {
    return (
      searchQuery.length > 0 &&
      filteredFoods.length === 0 &&
      !addedFoods.some((food) =>
        food.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
  }, [searchQuery, filteredFoods, addedFoods]);

  const addFood = (food: Food) => {
    const step = getStepByUnit(food.unit);
    const quantity = step;

    const displayQuantity =
        food.unit === "colheres de sopa"
        ? `${quantity} ${food.unit}`
        : `${quantity}g`;

    setAddedFoods((prev) => [
        ...prev,
        {
        ...food,
        quantity,
        displayQuantity,
        calories: calculateCalories(food, quantity),
        },
    ]);
  };

  const updateQuantity = (id: string, delta: number) => {
    setAddedFoods((prev) =>
      prev.flatMap((food) => {
        if (food.id !== id) return food;

        const step = food.unit === "colheres de sopa" ? 1 : 50;
        const newQuantity = food.quantity + delta * step;

        if (newQuantity < step) return [];

        return {
          ...food,
          quantity: newQuantity,
          displayQuantity:
            food.unit === "colheres de sopa"
              ? `${newQuantity} ${food.unit}`
              : `${newQuantity}g`,
          calories: calculateCalories(food, newQuantity),
        };
      })
    );
  };

  const totalCalories = useMemo(() => {
    return addedFoods.reduce((sum, food) => sum + food.calories, 0);
  }, [addedFoods]);

  return {
    searchQuery,
    setSearchQuery,
    addedFoods,
    filteredFoods,
    noResults,
    totalCalories,
    addFood,
    updateQuantity,
  };
}