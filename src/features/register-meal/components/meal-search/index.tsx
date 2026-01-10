import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import type { MealSearchProps } from "./@types";

import './meal-search.css';

export function MealSearch({ value, onChange }: Readonly<MealSearchProps>) {
  return (
    <div className="meal-search">
      <MagnifyingGlassIcon size={20} />
      <input
        placeholder="Buscar alimento..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
