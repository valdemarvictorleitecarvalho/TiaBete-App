import { formatSectionTitle } from "@features/recipe-details/utils";
import type { RecipeTabContentProps } from "./@types";

import './recipe-tab-content.css';

export const RecipeTabContent = ({
  activeTab,
  ingredients,
  preparation,
}: RecipeTabContentProps) => {
  if (activeTab === "preparation") {
    return <p className="recipe-tab-preparation">{preparation}</p>;
  }

  return (
    <>
      {Object.entries(ingredients)
        .filter(([, items]) => items.length > 0)
        .map(([sectionKey, items]) => (
          <div key={sectionKey}>
            <p className="recipe-content-section-title">
              {formatSectionTitle(sectionKey)}
            </p>

            <ul className="recipe-content-list">
              {items.map((item: string, i: number) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
    </>
  );
};
