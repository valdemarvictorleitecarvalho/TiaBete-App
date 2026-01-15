import { useNavigate } from "react-router-dom";
import { RecipeCard } from "./components/recipe-card";
import type { RecipeListProps } from "./@types";
import { EmptyRecipes } from "./components/empty-recipes";

import "./recipe-list.css";

export function RecipeList({ recipes = [] }: RecipeListProps) {
  const navigate = useNavigate();

  if (recipes.length === 0) {
    return (
      <section className="recipe-section">
        <h2 className="recipe-section-title">Receitas para você!</h2>
        <EmptyRecipes />
      </section>
    );
  }

  return (
    <section className="recipe-section">
      <h2 className="recipe-section-title">Receitas para você!</h2>

      <div className="recipe-grid">
        {recipes.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            id={recipe.id}
            name={recipe.title}
            image={recipe.image}
            matchPercentage={recipe.matchPercentage}
            onClick={(id) => navigate(`/recipe/${id}`)}
          />
        ))}
      </div>
    </section>
  );
} 