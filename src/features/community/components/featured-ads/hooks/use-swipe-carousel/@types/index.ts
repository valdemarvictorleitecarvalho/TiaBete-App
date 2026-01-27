export interface UseSwipeCarouselProps {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onClick?: () => void;
  swipeThreshold?: number;
  autoPlay?: boolean;
  interval?: number;
}
