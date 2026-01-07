
import { statusConfig } from "../recipe-list/components/recipe-card/@constants";
import type { GlucoseCardProps } from "./@types";

import "./glucose-card.css";

export function GlucoseCard({ value, status, className = "" }: Readonly<GlucoseCardProps>) {
  const config = statusConfig[status];
  const Icon = config.icon;

  const classes = `glucose-card ${config.cardClass} ${className}`.trim();

  return (
    <div className={classes}>
      <div className="glucose-card-content">
        <div className="glucose-card-left">
          <div className="glucose-card-value">
            <span className="glucose-number">{value}</span>
            <span className="glucose-unit">mg/dL</span>
          </div>

          <p className="glucose-label">{config.label}</p>
        </div>

        <div className="glucose-icon-wrapper">
          <Icon size={115} weight="regular" />
        </div>
      </div>
    </div>
  );
}
