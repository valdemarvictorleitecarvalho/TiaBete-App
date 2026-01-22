import { HelpButton } from '@shared/components/help-button';
import type { MealHeaderProps } from './@types';

import './meal-header.css';

export const MealHeader = ({ onOpenHelp }: MealHeaderProps) => {
  const now = new Date();
  const formattedDate = `Hoje, ${now
    .getHours()
    .toString()
    .padStart(2, "0")}:${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;

  return (
    <div className="meal-header">
      <h2>Registrar Refeição</h2>
      <div className="register-meal-help" style={{ '--i': 5 } as React.CSSProperties}>
        <HelpButton
          onClick={onOpenHelp}
          helpLabel="Guia de Refeição"
        />

        <p>{formattedDate}</p>
      </div>
    </div>
  );
}
