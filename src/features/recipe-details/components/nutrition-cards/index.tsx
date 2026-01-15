import { OnigiriIcon, EggIcon, FireIcon, DropIcon, AvocadoIcon } from "@phosphor-icons/react";
import type { NutritionCardsProps } from "./@types";

import "./nutrition-cards.css";

export const NutritionCards = ({
  carbs,
  protein,
  calories,
  fat,
  fiber
}: NutritionCardsProps) => {
  return (
    <div className="nutri-info-container">
      <div className="nutri-info-row">
        <div className="nutri-item">
          <span>carbs</span>
          <div className="nutri-item-icon"><OnigiriIcon size={24} /></div>
          <span>{carbs}g</span>
        </div>
        <div className="nutri-item">
          <span>proteínas</span>
          <div className="nutri-item-icon"><EggIcon size={24} /></div>
          <span>{protein}g</span>
        </div>
        <div className="nutri-item">
          <span>lipídios</span>
          <div className="nutri-item-icon"><DropIcon size={24} /></div>
          <span>{fat}g</span>
        </div>
        <div className="nutri-item">
          <span>fibras</span>
          <div className="nutri-item-icon"><AvocadoIcon size={24} /></div>
          <span>{fiber}g</span>
        </div>
        <div className="nutri-item">
          <span>kcal</span>
          <div className="nutri-item-icon"><FireIcon size={24} /></div>
          <span>{calories}</span>
        </div>
      </div>
    </div>
  );
};