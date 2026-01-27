import { MapPinAreaIcon } from "@phosphor-icons/react";
import type { SupportCardProps } from "./@types";

import './support-card.css';

export function SupportCard({ location, style }: Readonly<SupportCardProps>) {
  return (
    <div className="support-card" style={style}>
      <div className="support-card-icon">
        <MapPinAreaIcon size={32} />
      </div>

      <div className="support-card-info">
        <div className="support-card-header">
          <div className="support-card-title">
            <h3>{location.name}</h3>

            <div className="support-card-badges">
              {location.isPartner && (
                <span className="badge badge-partner">Parceiro</span>
              )}

              {location.type === "PHARMACY" && location.coupon && (
                <span className="badge badge-coupon">
                  Cupom: {location.coupon}
                </span>
              )}
            </div>
          </div>

          <span className="distance-badge">{location.distance}</span>
        </div>

        <p className="support-card-address">{location.address}</p>

        {location.phone && (
          <p className="support-card-phone">{location.phone}</p>
        )}
      </div>
    </div>
  );
}
