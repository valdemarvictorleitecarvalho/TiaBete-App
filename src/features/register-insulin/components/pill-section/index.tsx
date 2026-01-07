import type { PillSectionProps } from "./@types";

import './pill-section.css';

export const PillSection = <T,> ({
  title,
  options,
  value,
  onChange
}: Readonly<PillSectionProps<T>>) => {
  return (
    <section>
      <p className="section-title">{title}</p>

      <div className="pill-group">
        {options.map(o => (
          <button
            key={`${o.value}`}
            onClick={() => onChange(o.value)}
            className={`pill-btn ${value === o.value ? "pill-active" : ""}`}
          >
            {o.icon}
            {o.label}
          </button>
        ))}
      </div>
    </section>
  );
}
