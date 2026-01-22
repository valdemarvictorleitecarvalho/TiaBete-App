import { MagnifyingGlassIcon, XCircleIcon } from "@phosphor-icons/react";
import type { SupportSearchProps } from "./@types";

import './support-search.css';

export function SupportSearch({ value, onChange }: Readonly<SupportSearchProps>) {
  return (
    <div className="support-search">
      <MagnifyingGlassIcon size={20} />
      <input
        type="text"
        placeholder="Buscar local de apoio..."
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
