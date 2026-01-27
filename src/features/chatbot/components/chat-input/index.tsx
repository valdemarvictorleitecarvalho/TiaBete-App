import { PaperclipIcon, PaperPlaneRightIcon } from "@phosphor-icons/react";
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
      <div className="chat-input-container">
        
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Pergunte-me..."
          disabled={isTyping}
          onKeyDown={(e) => {
            if (isTyping) return;
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
          rows={1}
        />

        <div className="chat-input-footer">
          <div className="input-actions-left">
            <button 
              className="action-btn" 
              onClick={() => alert("Anexar arquivo")} 
              disabled={true}
              title="Anexar arquivo"
            >
              <PaperclipIcon size={20} />
            </button>
          </div>

          <div className="input-actions-right">
            <button 
              className="send-btn" 
              onClick={onSend} 
              disabled={!value.trim() || isTyping}
              title="Enviar"
            >
              <PaperPlaneRightIcon size={20} weight="fill" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}