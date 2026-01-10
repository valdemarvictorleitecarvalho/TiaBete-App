import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { ErrorToast } from "@shared/components/error-toast";
import { MealHeader } from "./components/meal-header";
import { MealSearch } from "./components/meal-search";
import { AddedFoodList } from "./components/added-food-list";
import { AvailableFoodList } from "./components/available-food-list";
import { useMealFoods } from "./hooks/use-meal-foods";

import "./register-meal-page.css";

export const RegisterMealPage = () => {
  const {
    searchQuery,
    setSearchQuery,
    addedFoods,
    filteredFoods,
    noResults,
    totalCalories,
    addFood,
    updateQuantity,
  } = useMealFoods();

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
        totalCalories={totalCalories}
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
