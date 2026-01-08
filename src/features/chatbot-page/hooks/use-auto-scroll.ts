import { useEffect } from "react";
import type { UseAutoScrollProps } from "./@types";

export function useAutoScroll({
  ref,
  deps
}: UseAutoScrollProps) {
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
  }, [ref, deps]);
}