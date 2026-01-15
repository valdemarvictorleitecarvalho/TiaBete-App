import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { ErrorToast } from "@shared/components/error-toast";
import { MealHeader } from "./components/meal-header";
import { MealSearch } from "./components/meal-search";
import { AddedFoodList } from "./components/added-food-list";
import { AvailableFoodList } from "./components/available-food-list";
import { useMealFoods } from "./hooks/use-meal-foods";

import "./register-meal-page.css";
import { CenteredLoader } from "@shared/components/centered-loader";

export const RegisterMealPage = () => {
  const {
    isPageLoading,
    searchQuery,
    setSearchQuery,
    addedFoods,
    filteredFoods,
    noResults,
    totalCalories,
    addFood,
    updateQuantity,
    registerMeal, 
    saving 
  } = useMealFoods();

  if (isPageLoading) {
    return (
      <div className="register-meal-page">
        <Header leftComponent={<ReturnArrow />} />
        <CenteredLoader />
      </div>
    );
  }

  return (
    <div className="register-meal-page">
      <Header leftComponent={<ReturnArrow />} />

      <div style={{ '--i': 0 } as React.CSSProperties}>
        <MealHeader />
      </div>

      <div style={{ '--i': 1 } as React.CSSProperties}>
        <MealSearch
          value={searchQuery}
          onChange={setSearchQuery}
        />
      </div>

      <div style={{ '--i': 2 } as React.CSSProperties}>
        <AddedFoodList
          foods={addedFoods}
          totalCalories={totalCalories}
          onUpdateQuantity={updateQuantity}
          onRegister={registerMeal} 
          loading={saving} 
        />
      </div>

      {noResults && (
        <ErrorToast message="Alimento inexistente" />
      )}

      {!noResults && (
        <div style={{ '--i': 3 } as React.CSSProperties}>
          <AvailableFoodList
            foods={filteredFoods}
            onAddFood={addFood}
          />
        </div>
      )}
    </div>
  );
}