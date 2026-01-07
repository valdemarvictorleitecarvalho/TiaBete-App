import { useState } from "react";
import { pantryItems } from "./@constants"

import './onboarding-pantry-form.css';

export const OnBoardingPantryForm = () => {
    const [selected, setSelected] = useState<string[]>([]);

    const toggleItem = (id: string) => {
        setSelected((prev) =>
        prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
        );
    };

    return (
        <div className="pantry-grid-form">
            {pantryItems.map((item) => (
                <button
                    key={item.id}
                    onClick={() => toggleItem(item.id)}
                    className={`pantry-item-form ${
                        selected.includes(item.id)
                        ? "pantry-item-selected-form"
                        : "pantry-item-unselected-form"
                    }`}
                >
                    <span className="pantry-emoji-form">{item.emoji}</span>
                    <span className="pantry-label-form">{item.label}</span>
                </button>
            ))}
        </div>
    )
}