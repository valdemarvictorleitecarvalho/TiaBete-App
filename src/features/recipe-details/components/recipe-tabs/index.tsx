import type { RecipeTabsProps } from "./@types";

import './recipe-tabs.css';

export const RecipeTabs = ({ activeTab, onChange }: RecipeTabsProps) => {
  return (
    <div className="recipe-details-tabs">
      <div
        className={`recipe-details-tabs-indicator ${
          activeTab === "ingredients" ? "left" : "right"
        }`}
      />

      <button
        className={`recipe-details-tab-btn ${activeTab === "ingredients" ? "active" : ""}`}
        onClick={() => onChange("ingredients")}
      >
        Ingredientes
      </button>

      <button
        className={`recipe-details-tab-btn ${activeTab === "preparation" ? "active" : ""}`}
        onClick={() => onChange("preparation")}
      >
        Preparação
      </button>
    </div>
  );
};
