import { useState } from "react";
import { XIcon } from "@phosphor-icons/react";
import type { HelpModalProps } from "./@types";

import "./help-modal.css";

/** Milliseconds to wait for the closing animation before calling `onClose`. */
const ANIMATION_DURATION = 300;

/**
 * Help sheet. `onClose` runs only after the closing animation.
 * Section titles and item labels are used as React keys, so they must be unique.
 */
export const HelpModal = ({
  isOpen,
  onClose,
  title,
  sections,
}: HelpModalProps) => {
  const [isClosing, setIsClosing] = useState(false);

  const shouldRender = isOpen || isClosing;

  const closeWithAnimation = () => {
    if (isClosing) return;

    setIsClosing(true);

    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, ANIMATION_DURATION);
  };

  if (!shouldRender) return null;

  return (
    <div
      className={`insulin-help-overlay ${isClosing ? "closing" : ""}`}
      onClick={closeWithAnimation}
    >
      <div
        className={`insulin-help-card ${isClosing ? "closing" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="insulin-help-header">
          <h3>{title}</h3>
          <button
            className="close-btn"
            onClick={closeWithAnimation}
            type="button"
          >
            <XIcon size={20} weight="bold" />
          </button>
        </div>

        <div className="help-scroll">
          {sections.map((section, index) => (
            <div key={section.title}>
              <div className="help-section">
                <h4>{section.title}</h4>

                {section.items.map((item) => (
                  <div key={item.label} className="help-item">
                    <span className="help-label">{item.label}</span>
                    <p className="help-desc">{item.desc}</p>
                  </div>
                ))}
              </div>

              {index < sections.length - 1 && (
                <div className="help-divider" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
