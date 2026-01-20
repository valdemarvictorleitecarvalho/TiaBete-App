import tiabeteLogo from "@assets/tiabetelogorender.png";
import type { ChatMessageItemProps } from "./@types";

import './chat-message-item.css';

export const ChatMessageItem = ({ text, isBot }: Readonly<ChatMessageItemProps>) => {
  return (
    <div className={`chat-message ${isBot ? "bot" : "user"}`}>
      {isBot && (
        <div className="chat-bot-icon">
          <img src={tiabeteLogo} alt="tiabete-logo" />
        </div>
      )}

      <div className="chat-bubble-group">
        <div className="chat-bubble">
          <p>{text}</p>
        </div>
      </div>
    </div>
  );
}
