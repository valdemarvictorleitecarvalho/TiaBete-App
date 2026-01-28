import { Header } from "@shared/components/header";
import { BottomNav } from "@shared/components/bottom-nav";
import { ChatEmpty } from "./components/chat-empty";
import { ChatMessages } from "./components/chat-messages";
import { ChatInput } from "./components/chat-input";
import { quickSuggestions } from "./@constants";
import { useChat } from "./hooks/use-chat"; 

import "./chatbot-page.css";

export function ChatbotPage() {
  const {
    messages,
    input,
    setInput,
    isTyping,
    isStreaming,
    textareaRef,
    messagesEndRef,
    handleSend
  } = useChat();

  return (
    <div className="chat-page">
      <Header highlight="Assistente TiaBete" />

      <main className="chat-content">
        {messages.length === 0 ? (
          <ChatEmpty
            suggestions={quickSuggestions}
            onSelect={(text) => handleSend(text)}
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
        isTyping={isTyping || isStreaming} 
      />

      <BottomNav />
    </div>
  );
}