import { useEffect } from "react";
import type { UseAutoResizeTextareaProps } from "./@types";

export function useAutoResizeTextarea({
  ref,
  value
}: UseAutoResizeTextareaProps) {
  useEffect(() => {
    const textarea = ref.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [value, ref]);
}