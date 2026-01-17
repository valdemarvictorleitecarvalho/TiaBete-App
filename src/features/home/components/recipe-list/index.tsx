import { useNavigate } from "react-router-dom";
import { RecipeCard } from "./components/recipe-card";
import type { RecipeListProps } from "./@types";
import { EmptyRecipes } from "./components/empty-recipes";

import "./recipe-list.css";

export function RecipeList({ recipes = [] }: Readonly<RecipeListProps>) {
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
        {recipes.map((recipe, index) => (
          <div 
            key={recipe.id} 
            style={{ '--i': index } as React.CSSProperties}
            className="recipe-card-wrapper"
          >
            <RecipeCard
              id={recipe.id}
              name={recipe.title}
              image={recipe.image}
              matchPercentage={recipe.matchPercentage}
              onClick={(id) => navigate(`/recipe/${id}`)}
            />
          </div>
        ))}
      </div>
    </section>
  );
} 