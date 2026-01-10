import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { recipes } from "./@constants";
import type { Ingredients } from "./@types";
import { NutritionCards } from "./components/nutrition-cards";
import { RecipeTabs } from "./components/recipe-tabs";
import { RecipeTabContent } from "./components/recipe-tab-content";

import "./recipe-details-page.css";

export const RecipeDetailsPage = () => {
  const { id } = useParams();

  const recipe = useMemo(() => recipes.find((r) => r.id === id), [id]);

  const [activeTab, setActiveTab] =
    useState<"ingredients" | "preparation">("ingredients");

  return (
    <div className="recipe-details-page">
      <Header leftComponent={<ReturnArrow />} />

      <main className="recipe-details-content">
        <h2 className="recipe-details-title" style={{ '--i': 0 } as React.CSSProperties}>{recipe!.title}</h2>

        <div className="recipe-details-image" style={{ '--i': 1 } as React.CSSProperties}>
          <img src={recipe!.image} alt={recipe!.title} />
        </div>

        <p className="recipe-details-description " style={{ '--i': 2 } as React.CSSProperties}>{recipe!.description}</p>

        <NutritionCards
          carbs={recipe!.carbs}
          protein={recipe!.protein}
          calories={recipe!.calories}
        />

        <RecipeTabs
          activeTab={activeTab} 
          onChange={setActiveTab}
        />
        
        <div className="recipe-details-tab-content" key={activeTab}>
            <RecipeTabContent
              activeTab={activeTab}
              ingredients={recipe!.ingredients as Ingredients}
              preparation={recipe!.preparation}
            />
        </div>
      </main>
    </div>
  );
}
