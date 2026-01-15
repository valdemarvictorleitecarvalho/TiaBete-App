import { useState } from "react";
import { useParams } from "react-router-dom";
import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { NutritionCards } from "./components/nutrition-cards";
import { RecipeTabs } from "./components/recipe-tabs";
import { RecipeTabContent } from "./components/recipe-tab-content";
import type { Ingredients } from "./@types";
import { useRecipeDetails } from "./hooks/use-recipe-details";
import { CenteredLoader } from "@shared/components/centered-loader";

import "./recipe-details-page.css";

export const RecipeDetailsPage = () => {
  const { id } = useParams<{ id: string }>();

  const { recipe, loading } = useRecipeDetails(id);

  const [activeTab, setActiveTab] =
    useState<"ingredients" | "preparation">("ingredients");

  if (loading) return (
    <div className="recipe-details-page">
      <CenteredLoader />;
    </div>
  )

  return (
    <div className="recipe-details-page">
      <Header leftComponent={<ReturnArrow />} />

      <main className="recipe-details-content">
        <h2 className="recipe-details-title" style={{ '--i': 0 } as React.CSSProperties}>
            {recipe!.title}
        </h2>

        <div className="recipe-details-image" style={{ '--i': 1 } as React.CSSProperties}>
          <img src={recipe!.image} alt={recipe!.title} />
        </div>

        {recipe!.description && (
            <p className="recipe-details-description" style={{ '--i': 2 } as React.CSSProperties}>
                {recipe!.description}
            </p>
        )}

        <NutritionCards
          carbs={recipe!.carbs}
          protein={recipe!.protein}
          calories={recipe!.calories}
          fat={recipe!.fat}     
          fiber={recipe!.fiber} 
        />

        <RecipeTabs
          activeTab={activeTab} 
          onChange={setActiveTab}
        />
        
        <div className="recipe-details-tab-content">
            <RecipeTabContent
              activeTab={activeTab}
              ingredients={(recipe!.ingredients as Ingredients) ?? {}} 
              preparation={recipe!.preparation ?? "Modo de preparo não disponível."}
            />
        </div>
      </main>
    </div>
  );
}