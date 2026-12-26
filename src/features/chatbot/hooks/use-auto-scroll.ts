import { useEffect } from "react";
import type { UseAutoScrollProps } from "./@types";

/**
 * Scrolls to `ref` when `ref` or the `deps` array changes. The array is compared by identity,
 * so a new literal scrolls on every render.
 */
export function useAutoScroll({
  ref,
  deps
}: UseAutoScrollProps) {
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
  }, [ref, deps]);
}