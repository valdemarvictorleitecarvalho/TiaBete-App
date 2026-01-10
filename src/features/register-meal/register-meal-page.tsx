import { useState } from "react";
import type { Food, AddedFood } from "./@types/";
import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { ErrorToast } from "@shared/components/error-toast";
import { availableFoods } from "./@constants/";

import "./register-meal-page.css";
import { MealHeader } from "./components/meal-header";
import { MealSearch } from "./components/meal-search";
import { AddedFoodList } from "./components/added-food-list";
import { AvailableFoodList } from "./components/available-food-list";
import { calculateCalories } from "./utils";


export const RegisterMealPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [addedFoods, setAddedFoods] = useState<AddedFood[]>([]);

  const filteredFoods = availableFoods.filter(
    (food) =>
      food.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !addedFoods.some((added) => added.id === food.id)
  );

  const noResults =
    searchQuery.length > 0 &&
    filteredFoods.length === 0 &&
    !addedFoods.some((f) =>
      f.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const addFood = (food: Food) => {
    const quantity = food.unit === "colheres de sopa" ? 3 : 150;

    const displayQuantity =
        food.unit === "colheres de sopa"
        ? `${quantity} ${food.unit}`
        : `${quantity}g`;

    const calories = calculateCalories(food, quantity);

    setAddedFoods([
        ...addedFoods,
        {
        ...food,
        quantity,
        displayQuantity,
        calories,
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

  return (
    <div className="register-meal-page">
      <Header leftComponent={<ReturnArrow />} />

      <MealHeader />

      <MealSearch
        value={searchQuery}
        onChange={setSearchQuery}
      />

      <AddedFoodList
        foods={addedFoods}
        onUpdateQuantity={updateQuantity}
      />

      {noResults && (
        <ErrorToast message="Alimento inexistente" />
      )}

      {!noResults && (
        <AvailableFoodList
          foods={filteredFoods}
          onAddFood={addFood}
        />
      )}
    </div>
  );
}
