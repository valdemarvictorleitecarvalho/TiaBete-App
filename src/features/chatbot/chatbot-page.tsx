import { useRef, useState } from "react";
import { Header } from "@shared/components/header";
import { BottomNav } from "@shared/components/bottom-nav";
import { useAutoResizeTextarea } from "./hooks/use-auto-resize-text-area";
import { useAutoScroll } from "./hooks/use-auto-scroll";
import { ChatEmpty } from "./components/chat-empty";
import { ChatMessages } from "./components/chat-messages";
import { ChatInput } from "./components/chat-input";
import type { Message } from "./@types";
import { quickSuggestions } from "./@constants";
import { sendMessage } from "../chatbot-page/services/chat-api";


import "./chatbot-page.css";

export function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useAutoResizeTextarea({ ref: textareaRef, value: input });
  useAutoScroll({ ref: messagesEndRef, deps: [messages, isTyping] });

  const handleSend = async (text?: string) => {
    const messageText = text ?? input;
    if (!messageText.trim()) return;

    setMessages((prev) => [
      ...prev,
      { id: prev.length + 1, text: messageText, isBot: false },
    ]);

    setInput("");
    setIsTyping(true);

    try {
      const answer = await sendMessage(messageText);

      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          text: answer,
          isBot: true,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          text: "Erro ao conectar com o assistente. Tente novamente.",
          isBot: true,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };


  return (
    <div className="chat-page">
      <Header highlight="Assistente TiaBete" />

      <main className="chat-content">
        {messages.length === 0 ? (
          <ChatEmpty
            suggestions={quickSuggestions}
            onSelect={handleSend}
          />
        ) : (
          <ChatMessages
            messages={messages}
            isTyping={isTyping}
            endRef={messagesEndRef}
          />
        )}
      </main>

      <ChatInput
        value={input}
        textareaRef={textareaRef}
        onChange={setInput}
        onSend={() => handleSend()}
        isTyping={isTyping}
      />

      <BottomNav />
    </div>
  );
}
