import type { StepIndicatorProps } from "./@types";

import "./step-indicator.css";

export const StepIndicator = ({ totalSteps, currentStep }: Readonly<StepIndicatorProps>) => {
  const steps = Array.from({ length: totalSteps });

  return (
    <div className="step-container">
      {steps.map((_, index) => (
        <div key={index} className="step-wrapper">
          <div
            className={`step-dot ${
              index <= currentStep ? "active" : "inactive"
            }`}
          />
          {index < totalSteps - 1 && (
            <div
              className={`step-line ${
                index < currentStep ? "active" : "inactive"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
