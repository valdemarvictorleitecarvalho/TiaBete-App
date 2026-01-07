import { useState } from "react";
import { InsulinRatioMeals } from "./@constants";

import "./onboarding-insulin-ratio-form.css";

export const OnBoardingInsulinRatioForm = () => {
  const [customByTime, setCustomByTime] = useState(true);

  const [timeRatios, setTimeRatios] = useState(InsulinRatioMeals);

  const [singleRatio, setSingleRatio] = useState("");

  const updateTimeRatio = (index: number, value: string) => {
    const updated = [...timeRatios];
    updated[index].value = value;
    setTimeRatios(updated);
  };

  return (
    <div className="ratio-container">
      <div className="ratio-toggle-row">
        <input 
          type="checkbox"
          className="ratio-switch"
          checked={customByTime}
          onChange={() => setCustomByTime(!customByTime)}
        />

        <div>
          <p className="ratio-title">Personalizar por horários?</p>
          <p className="ratio-badge">mais indicado</p>
        </div>
      </div>

      <div>
        <h2 className="ratio-section-title">
          1 unidade de insulina cobre:
        </h2>

        {customByTime ? (
          <div className="ratio-time-list">
            {timeRatios.map((slot, index) => (
              <div key={slot.label} className="ratio-time-row">
                <span className="ratio-time-label">{slot.label}</span>

                <div className="ratio-input-group">
                  <input
                    type="text"
                    value={slot.value}
                    onChange={(e) => updateTimeRatio(index, e.target.value)}
                    className="ratio-input"
                  />
                  <span className="ratio-unit">g/UI</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="ratio-single-row">
            <span className="ratio-unit-text">1 Unidade cobre</span>
            <div className="ratio-input-group">
                <input
                  type="text"
                  value={singleRatio}
                  onChange={(e) => setSingleRatio(e.target.value)}
                  className="ratio-input"
                />
                <span className="ratio-unit-text">g/UI</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
