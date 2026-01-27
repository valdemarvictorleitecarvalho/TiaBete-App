import type { RefObject } from "react";

export interface UseAutoResizeTextareaProps {
    ref: RefObject<HTMLTextAreaElement | null>;
    value: string;
}

export interface UseAutoScrollProps {
    ref: RefObject<HTMLDivElement | null>;
    deps: unknown[];
}