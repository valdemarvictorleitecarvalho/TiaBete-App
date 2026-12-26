import { useEffect, useId, useRef, useState } from "react";
import { XIcon } from "@phosphor-icons/react";
import { useEscapeKey } from "@shared/hooks/use-escape-key";
import type { HelpModalProps } from "./@types";

import "./help-modal.css";

/** Milliseconds to wait for the closing animation before calling `onClose`. */
const ANIMATION_DURATION = 300;

/**
 * Help sheet, closed by its button, the backdrop or Escape. `onClose` runs only after the closing
 * animation, and the focus then returns to where it was.
 * Section titles and item labels are used as React keys, so they must be unique.
 */
export const HelpModal = ({
  isOpen,
  onClose,
  title,
  sections,
}: HelpModalProps) => {
  const [isClosing, setIsClosing] = useState(false);

  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const shouldRender = isOpen || isClosing;

  const closeWithAnimation = () => {
    if (isClosing) return;

    setIsClosing(true);

    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, ANIMATION_DURATION);
  };

  useEscapeKey(shouldRender, closeWithAnimation);

  useEffect(() => {
    if (!shouldRender) return;

    const opener = document.activeElement;
    closeButtonRef.current?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [shouldRender]);

  if (!shouldRender) return null;

  return (
    <div className={`insulin-help-overlay ${isClosing ? "closing" : ""}`}>
      {/* For pointers only: the keyboard has Escape and the close button. */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Fechar guia"
        className="insulin-help-backdrop"
        onClick={closeWithAnimation}
      />
      <dialog
        open
        aria-modal="true"
        aria-labelledby={titleId}
        className={`insulin-help-card ${isClosing ? "closing" : ""}`}
      >
        <div className="insulin-help-header">
          <h3 id={titleId}>{title}</h3>
          <button
            ref={closeButtonRef}
            aria-label="Fechar"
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
      </dialog>
    </div>
  );
};
