import { useEffect } from "react";
import type { UseAutoScrollProps } from "./@types";

/**
 * Scrolls to `ref` when `ref` or the `deps` array changes. The array is compared by identity,
 * so callers memoize it: a new literal would scroll on every render.
 */
export function useAutoScroll({
  ref,
  deps
}: UseAutoScrollProps) {
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
  }, [ref, deps]);
}