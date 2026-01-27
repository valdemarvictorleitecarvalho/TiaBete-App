import { MagnifyingGlassIcon, XCircleIcon } from "@phosphor-icons/react";
import type { MealSearchProps } from "./@types";

import "./meal-search.css";

export function MealSearch({ value, onChange }: Readonly<MealSearchProps>) {
  return (
    <div className="meal-search">
      <MagnifyingGlassIcon size={20} />

      <input
        placeholder="Buscar alimento..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />

      {value && (
        <button
          type="button"
          className="clear-btn"
          onClick={() => onChange("")}
          aria-label="Limpar busca"
        >
          <XCircleIcon size={18} weight="fill" />
        </button>
      )}
    </div>
  );
}
