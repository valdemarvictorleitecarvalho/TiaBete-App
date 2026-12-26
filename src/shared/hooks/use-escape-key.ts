import { useEffect, useEffectEvent } from "react";

/** Calls `onEscape` for the Escape key while `active`, wherever the focus is: overlays close with it. */
export function useEscapeKey(active: boolean, onEscape: () => void) {
  const handleEscape = useEffectEvent(onEscape);

  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleEscape();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [active]);
}
