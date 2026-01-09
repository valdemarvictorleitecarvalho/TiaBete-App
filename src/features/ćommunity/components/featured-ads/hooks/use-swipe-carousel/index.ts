import { useRef } from "react";
import type { UseSwipeCarouselProps } from "./@types";

export function useSwipeCarousel({
  onSwipeLeft,
  onSwipeRight,
  onClick,
  swipeThreshold = 30,
}: UseSwipeCarouselProps) {
  const startX = useRef<number | null>(null);
  const isDragging = useRef(false);

  const getX = (e: TouchEvent | MouseEvent) =>
    "touches" in e ? e.touches[0].clientX : e.clientX;

  const onStart = (e: React.TouchEvent | React.MouseEvent) => {
    startX.current = getX(e.nativeEvent);
    isDragging.current = false;
  };

  const onMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (startX.current === null) return;

    const diff = Math.abs(getX(e.nativeEvent) - startX.current);
    if (diff > 5) {
      isDragging.current = true;
    }
  };

  const onEnd = (e: React.TouchEvent | React.MouseEvent) => {
    if (startX.current === null) return;

    const endX = getX(e.nativeEvent);
    const diff = endX - startX.current;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff < 0) {
        onSwipeLeft();
      } else {
        onSwipeRight();
      }
    } else if (!isDragging.current) {
      onClick?.();
    }

    startX.current = null;
    isDragging.current = false;
  };

  return {
    bind: {
      onMouseDown: onStart,
      onMouseMove: onMove,
      onMouseUp: onEnd,
      onTouchStart: onStart,
      onTouchMove: onMove,
      onTouchEnd: onEnd,
    },
  };
}
