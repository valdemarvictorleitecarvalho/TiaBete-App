import type { Message } from "@features/chatbot-page/@types";
import type { RefObject } from "react";

export interface ChatMessagesProps {
  messages: Message[];
  isTyping: boolean;
  endRef: RefObject<HTMLDivElement | null>;
}