import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import type { UnitsCounterProps } from "./@types";

import './units-counter.css';

export const UnitsCounter = ({ value, onIncrement, onDecrement }: Readonly<UnitsCounterProps>) => {
  return (
    <div className="units-counter">
      <button className="circle-btn" onClick={onDecrement}>
        <MinusIcon size={42} />
      </button>

      <div className="units-display">
        <span className="units-number">{value}</span>
        <p className="units-label">unidades</p>
      </div>

      <button className="circle-btn" onClick={onIncrement}>
        <PlusIcon size={42} />
      </button>
    </div>
  );
}