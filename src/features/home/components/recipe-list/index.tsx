import { useNavigate } from "react-router-dom";
import { recipes } from "./@constants";
import { RecipeCard } from "./components/recipe-card";

import "./recipe-list.css";

export function RecipeList() {
  const navigate = useNavigate();

  return (
    <section className="recipe-section">
      <h2 className="recipe-section-title">Receitas para você!</h2>

      <div className="recipe-grid">
        {recipes.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            id={recipe.id}
            name={recipe.name}
            image={recipe.image}
            onClick={(id) => navigate(`/recipe/${id}`)}
          />
        ))}
      </div>
    </section>
  );
}
