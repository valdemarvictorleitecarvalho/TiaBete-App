import { OnigiriIcon, EggIcon, FireIcon, DropIcon, AvocadoIcon } from "@phosphor-icons/react";
import type { NutritionCardsProps } from "./@types";

import "./nutrition-cards.css";

const formatGrams = (grams: number | null) => (grams === null ? "--" : `${grams}g`);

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
        <div className="nutri-item" style={{ '--j': 0 } as React.CSSProperties}>
          <span>carbs</span>
          <div className="nutri-item-icon"><OnigiriIcon size={24} /></div>
          <span>{carbs}g</span>
        </div>
        <div className="nutri-item" style={{ '--j': 1 } as React.CSSProperties}>
          <span>proteínas</span>
          <div className="nutri-item-icon"><EggIcon size={24} /></div>
          <span>{protein}g</span>
        </div>
        <div className="nutri-item" style={{ '--j': 2 } as React.CSSProperties}>
          <span>lipídios</span>
          <div className="nutri-item-icon"><DropIcon size={24} /></div>
          <span>{formatGrams(fat)}</span>
        </div>
        <div className="nutri-item" style={{ '--j': 3 } as React.CSSProperties}>
          <span>fibras</span>
          <div className="nutri-item-icon"><AvocadoIcon size={24} /></div>
          <span>{formatGrams(fiber)}</span>
        </div>
        <div className="nutri-item" style={{ '--j': 4 } as React.CSSProperties}>
          <span>kcal</span>
          <div className="nutri-item-icon"><FireIcon size={24} /></div>
          <span>{calories}</span>
        </div>
      </div>
    </div>
  );
};