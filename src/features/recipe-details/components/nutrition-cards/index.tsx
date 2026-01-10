import { OnigiriIcon, EggIcon, FireIcon } from "@phosphor-icons/react";
import type { NutritionCardsProps } from "./@types";

import "./nutrition-cards.css";

export const NutritionCards = ({
  carbs,
  protein,
  calories,
}: NutritionCardsProps) => {
  return (
    <div className="nutri-info">
      <div className="nutri-item">
        <div className="nutri-item-icon">
          <OnigiriIcon size={30} />
        </div>
        <span>{carbs} carbs</span>
      </div>

      <div className="nutri-item" style={{ '--i': 0 } as React.CSSProperties}>
        <div className="nutri-item-icon">
          <EggIcon size={30} />
        </div>
        <span>{protein} proteínas</span>
      </div>

      <div className="nutri-item">
        <div className="nutri-item-icon">
          <FireIcon size={30} />
        </div>
        <span>{calories} kcal</span>
      </div>
    </div>
  );
};
