import type { SupportListProps } from "./@types";
import { SupportCard } from "./components/support-card";

import './support-list.css';

export function SupportList({ locations }: Readonly<SupportListProps>) {
  return (
    <div className="support-list">
      {locations.map((location) => (
        <SupportCard key={location.id} location={location} />
      ))}
    </div>
  );
}
