import type { RecipeCardProps } from "./@types";

import "./recipe-card.css";

export function RecipeCard({ id, name, image, onClick, rightSlot }: Readonly<RecipeCardProps>) {
  return (
    <button onClick={() => onClick(id)} className="recipe-card">
      <div className="recipe-card-image-wrapper">
        <img src={image} alt={name} />
        {rightSlot}
      </div>
      <p className="recipe-card-title">{name}</p>
    </button>
  );
}
