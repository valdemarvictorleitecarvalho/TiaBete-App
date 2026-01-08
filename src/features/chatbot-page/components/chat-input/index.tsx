import { PaperPlaneRightIcon } from "@phosphor-icons/react";
import type { ChatInputProps } from "./@types";

import './chat-input.css';

export const ChatInput = ({
  value,
  textareaRef,
  onChange,
  onSend,
  isTyping,
}: Readonly<ChatInputProps>) => {
  return (
    <div className="chat-input-wrapper">
      <div className="chat-input">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (isTyping) return;

            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
          rows={1}
        />

        <button onClick={onSend} disabled={!value.trim() || isTyping}>
          <PaperPlaneRightIcon size={18} weight="fill" />
        </button>
      </div>
    </div>
  );
}
