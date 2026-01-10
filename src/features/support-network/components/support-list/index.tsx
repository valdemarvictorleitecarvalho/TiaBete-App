import type { SupportListProps } from "./@types";
import { SupportCard } from "./components/support-card";

import './support-list.css';

export function SupportList({ locations }: Readonly<SupportListProps>) {
  return (
    <div className="support-list">
      {locations.map((location, index) => (
        <SupportCard key={location.id} location={location} style={{ '--i': index } as React.CSSProperties} />
      ))}
    </div>
  );
}
