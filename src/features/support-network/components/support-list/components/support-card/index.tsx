import { MapPinAreaIcon } from "@phosphor-icons/react";
import type { SupportCardProps } from "./@types";

import './support-card.css';

export function SupportCard({ location }: Readonly<SupportCardProps>) {
  return (
    <div className="support-card">
      <div className="support-card-icon">
        <MapPinAreaIcon size={36} />
      </div>

      <div className="support-card-info">
        <div className="support-card-header">
          <h3>{location.name}</h3>
          <span>{location.distance}</span>
        </div>

        <p className="support-card-address">{location.address}</p>
        <p className="support-card-phone">{location.phone}</p>
      </div>
    </div>
  );
}
