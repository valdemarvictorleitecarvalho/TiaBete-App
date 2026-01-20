import type { RefObject } from "react";

export interface ChatInputProps {
  value: string;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onChange: (v: string) => void;
  onSend: () => void;
  isTyping: boolean;
}