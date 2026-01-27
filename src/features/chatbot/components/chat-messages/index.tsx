import { ChatMessageItem } from "../chat-message-item";
import { ChatTyping } from "../chat-typing";
import type { ChatMessagesProps } from "./@types";

import './chat-messages.css';

export function ChatMessages({ messages, isTyping, endRef }: Readonly<ChatMessagesProps>) {
  return (
    <div className="chat-messages">
      {messages.map((msg) => (
        <ChatMessageItem
          key={msg.id}
          text={msg.text}
          isBot={msg.isBot}
        />
      ))}

      {isTyping && <ChatTyping />}

      <div ref={endRef} />
    </div>
  );
}
