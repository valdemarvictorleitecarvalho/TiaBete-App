import { MagnifyingGlassIcon } from "@phosphor-icons/react";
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
    </div>
  );
}
