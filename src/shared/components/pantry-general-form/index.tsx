import { pantryItems } from "./@constants"
import type { PantryGeneralFormProps } from "./@types";

import './pantry-general-form.css';

export const PantryGeneralForm = ({ value, onToggle }: PantryGeneralFormProps) => {
  return (
    <div className="pantry-grid-form">
      {pantryItems.map((item) => {
        const selected = value.includes(item.id);

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onToggle(item.id)}
            className={`pantry-item-form ${
              selected
                ? "pantry-item-selected-form"
                : "pantry-item-unselected-form"
            }`}
          >
            <span className="pantry-emoji-form">{item.emoji}</span>
            <span className="pantry-label-form">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};