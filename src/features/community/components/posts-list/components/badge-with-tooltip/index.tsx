import type { BadgeWithTooltipProps } from "./@types";

import "./badge-with-tooltip.css";

export function BadgeWithTooltip({ badge, isOpen, onToggle, onClose }: Readonly<BadgeWithTooltipProps>) {
  return (
    <div className="badge-tooltip-wrapper">
      <div 
        className={`mini-badge ${isOpen ? "active" : ""}`}
        style={{ '--badge-color': badge.color } as React.CSSProperties}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
      >
        <badge.icon weight="fill" className="mini-badge-icon" />
      </div>

      {isOpen && (
        <>
          <div 
            className="tooltip-backdrop" 
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }} 
          />
          
          <div className="tiabete-tooltip">
            <div 
              className="tooltip-header" 
              style={{ 
                backgroundColor: `color-mix(in srgb, ${badge.color} 15%, white)`,
                color: badge.color 
              }}
            >
              <badge.icon size={20} weight="fill" />
            </div>

            <div className="tooltip-body">
              <span className="tooltip-title">{badge.title}</span>
              <span className="tooltip-desc">
                {badge.description || "Conquista desbloqueada."}
              </span>
            </div>
            <div className="tooltip-arrow" />
          </div>
        </>
      )}
    </div>
  );
}