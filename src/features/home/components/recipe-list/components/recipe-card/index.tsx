import type { RecipeCardProps } from "./@types";
import "./recipe-card.css";

export function RecipeCard({ id, name, image, onClick, matchPercentage }: Readonly<RecipeCardProps>) {
  return (
    <button onClick={() => onClick(id)} className="recipe-card">
      <div className="recipe-card-image-wrapper">
        <img src={image} alt={name} />
        {matchPercentage !== undefined && matchPercentage > 0 && (
            <span className="recipe-match-badge">
                {matchPercentage}% compatível
            </span>
        )}
      </div>
      <p className="recipe-card-title">{name}</p>
    </button>
  );
}
