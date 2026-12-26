import { useCallback, useEffect, useRef } from "react";
import type { UseSwipeCarouselProps } from "./@types";

/**
 * Mouse and touch gestures of a carousel. A movement beyond `swipeThreshold` (px) is a swipe; a press
 * that stays within 5 px and does not start on a button is a click. Autoplay calls `onSwipeLeft` every
 * `interval` ms and pauses while pressed.
 */
export function useSwipeCarousel({
  onSwipeLeft,
  onSwipeRight,
  onClick,
  swipeThreshold = 30,
  autoPlay = true,    
  interval = 5000,    
}: UseSwipeCarouselProps) {
  const startX = useRef<number | null>(null);
  const isDragging = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    if (!autoPlay) return;
    stopTimer(); 
    
    timerRef.current = setInterval(() => {
      onSwipeLeft();
    }, interval);
  }, [autoPlay, interval, onSwipeLeft, stopTimer]);

  useEffect(() => {
    startTimer();
    return () => stopTimer();
  }, [startTimer, stopTimer]);

  const getClientX = (e: React.TouchEvent | React.MouseEvent | TouchEvent | MouseEvent) => {
    if ('touches' in e && e.touches.length > 0) return e.touches[0].clientX;
    if ('clientX' in e) return e.clientX;
    return null;
  };

  const onStart = (e: React.TouchEvent | React.MouseEvent) => {
    stopTimer(); 
    const x = getClientX(e);
    if (x !== null) {
        startX.current = x;
        isDragging.current = false;
    }
  };

  const onMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (startX.current === null) return;
    
    const x = getClientX(e);
    if (x !== null) {
        const diff = Math.abs(x - startX.current);
        if (diff > 5) {
            isDragging.current = true;
        }
    }
  };

  const onEnd = (e: React.TouchEvent | React.MouseEvent) => {
    startTimer(); 

    if (startX.current === null) return;

    let endX: number | null = null;

    if ('changedTouches' in e.nativeEvent && e.nativeEvent.changedTouches.length > 0) {
        endX = e.nativeEvent.changedTouches[0].clientX;
    } else if ('clientX' in e) {
        endX = (e).clientX;
    }

    if (endX !== null) {
        const diff = endX - startX.current;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff < 0) {
                onSwipeLeft();
            } else {
                onSwipeRight();
            }
        } 
        else if (!isDragging.current) {
            const target = e.target as HTMLElement;
            const isButton = target.tagName === 'BUTTON' || target.closest('button');

            if (!isButton) {
                onClick?.();
            }
        }
    }

    startX.current = null;
    isDragging.current = false;
  };

  return {
    bind: {
      onMouseDown: onStart,
      onMouseMove: onMove,
      onMouseUp: onEnd,
      onMouseLeave: onEnd,
      onTouchStart: onStart,
      onTouchMove: onMove,
      onTouchEnd: onEnd,
    },
  };
}