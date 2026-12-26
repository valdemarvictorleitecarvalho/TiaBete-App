import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { ErrorToast } from "@shared/components/error-toast";
import { MealHeader } from "./components/meal-header";
import { MealSearch } from "./components/meal-search";
import { AddedFoodList } from "./components/added-food-list";
import { AvailableFoodList } from "./components/available-food-list";
import { useMealFoods } from "./hooks/use-meal-foods";
import { FOOD_GUIDE_DATA } from "./@constants";
import { HelpModal } from "@shared/components/help-modal";
import { useState } from "react";

import "./register-meal-page.css";

export const RegisterMealPage = () => {
  const [showHelp, setShowHelp] = useState(false);

  const {
    dbFoods,
    searchQuery,
    setSearchQuery,
    addedFoods,
    addFood,
    updateGrams,
    cyclePortion,
    registerMeal,
    saving,
    error,
    totalCalories,
  } = useMealFoods();

  const filteredFoods = dbFoods.filter((food) => {
    const isNotAdded = !addedFoods.some((added) => added.id === food.id);
    const matchesSearch = food.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase().trim());

    return isNotAdded && matchesSearch;
  });

  const showNoResultsToast =
    searchQuery.trim() !== "" && filteredFoods.length === 0;

  return (
    <div className="register-meal-page">
      <Header leftComponent={<ReturnArrow />} />

      <div style={{ "--i": 0 } as React.CSSProperties}>
        <MealHeader onOpenHelp={() => setShowHelp(true)} />
      </div>

      <div style={{ "--i": 1 } as React.CSSProperties}>
        <MealSearch value={searchQuery} onChange={setSearchQuery} />
      </div>

      <div style={{ "--i": 2 } as React.CSSProperties}>
        <AddedFoodList
          foods={addedFoods}
          totalCalories={totalCalories}
          onUpdateQuantity={updateGrams}
          onCyclePortion={cyclePortion}
          onRegister={registerMeal}
          loading={saving}
        />
      </div>

      {showNoResultsToast && (
        <ErrorToast message="Alimento inexistente" />
      )}

      {!showNoResultsToast && (
        <div style={{ "--i": 3 } as React.CSSProperties}>
          <AvailableFoodList
            foods={filteredFoods}
            onAddFood={addFood}
          />
        </div>
      )}

      {error && <ErrorToast message={error} />}

      <HelpModal
        isOpen={showHelp}
        onClose={() => setShowHelp(false)}
        title="Guia de Refeição"
        sections={FOOD_GUIDE_DATA}
      />
    </div>
  );
};