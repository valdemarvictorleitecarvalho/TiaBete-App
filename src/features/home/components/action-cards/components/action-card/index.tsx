import type { ActionCardProps } from "./@types";

import "./action-card.css";

export function ActionCard({ icon, label, onClick }: Readonly<ActionCardProps>) {
  return (
    <button onClick={onClick} className="action-card">
      {icon}
      <span
        className="action-card-label"
        dangerouslySetInnerHTML={{ __html: label }}
      />
    </button>
  );
}
