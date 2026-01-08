import { useEffect } from "react";
import type { UseAutoResizeTextareaProps } from "./@types";

export function useAutoResizeTextarea({
  ref,
  value
}: UseAutoResizeTextareaProps) {
  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.height = "auto";
    ref.current.style.height = ref.current.scrollHeight + "px";
  }, [value, ref]);
}