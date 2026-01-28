import { memo } from "react"; 
import tiabeteLogo from "@assets/tiabetelogorender.png";
import type { ChatMessageItemProps } from "./@types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import './chat-message-item.css';

export const ChatMessageItem = memo(({ text, isBot }: Readonly<ChatMessageItemProps>) => {
  return (
    <div className={`chat-message ${isBot ? "bot" : "user"}`}>
      {isBot && (
        <div className="chat-bot-icon">
          <img src={tiabeteLogo} alt="tiabete-logo" />
        </div>
      )}

      <div className="chat-bubble-group">
        <div className={`chat-bubble ${isBot ? "bot-bubble" : ""}`}>
          {isBot ? (
            <div className="chat-markdown">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {text}
              </ReactMarkdown>
            </div>
          ) : (
            <p>{text}</p>
          )}
        </div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  return prevProps.text === nextProps.text;
});