import { useEffect, useEffectEvent, type RefObject } from "react";

/**
 * Calls `onOutsidePress` for a press outside `ref` while `active`. It listens on the document because a
 * fixed backdrop only covers the nearest transformed ancestor, not the screen.
 */
export function useOutsidePress(ref: RefObject<HTMLElement | null>, active: boolean, onOutsidePress: () => void) {
  const handlePress = useEffectEvent((event: PointerEvent) => {
    if (!ref.current?.contains(event.target as Node)) onOutsidePress();
  });

  useEffect(() => {
    if (!active) return;

    const listener = (event: PointerEvent) => handlePress(event);
    document.addEventListener("pointerdown", listener);
    return () => document.removeEventListener("pointerdown", listener);
  }, [active]);
}
