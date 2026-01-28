import { useRef, useState } from "react";
import { sendMessage } from "../../chatbot-page/services/chat-api";
import { useAutoResizeTextarea } from "./use-auto-resize-text-area";
import { useAutoScroll } from "./use-auto-scroll";
import { delay, isSafeMDToChatRender } from "../utils"; 
import type { Message } from "../@types";

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useAutoResizeTextarea({ ref: textareaRef, value: input });
  useAutoScroll({ ref: messagesEndRef, deps: [messages, isTyping, isStreaming] });

  const handleSend = async (text?: string) => {
    const messageText = text ?? input;
    if (!messageText.trim() || isStreaming) return;

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), text: messageText, isBot: false },
    ]);

    setInput("");
    setIsTyping(true);

    try {
      const fullAnswer = await sendMessage(messageText);

      setIsTyping(false);
      setIsStreaming(true);

      const botMsgId = Date.now() + 1;

      setMessages((prev) => [
        ...prev,
        { id: botMsgId, text: "", isBot: true },
      ]);
      
      let currentIndex = 0;
      const baseChunkSize = 3; 
      
      const MAX_BUFFER_LOOKAHEAD = 50; 

      while (currentIndex < fullAnswer.length) {
        let nextIndex = currentIndex + baseChunkSize;
        let candidateText = fullAnswer.slice(0, nextIndex);
        
        let lookaheadCount = 0;
        
        while (
          nextIndex < fullAnswer.length && 
          !isSafeMDToChatRender(candidateText) && 
          lookaheadCount < MAX_BUFFER_LOOKAHEAD
        ) {
          nextIndex++;
          candidateText = fullAnswer.slice(0, nextIndex);
          lookaheadCount++;
        }

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === botMsgId
              ? { ...msg, text: candidateText }
              : msg
          )
        );

        currentIndex = nextIndex;

        const dynamicDelay = lookaheadCount > 10 ? 10 : (65 + Math.random() * 20);
        
        await delay(dynamicDelay);
      }

    } catch (error) {
      console.error(error);
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          text: "Erro ao conectar com o assistente. Tente novamente.",
          isBot: true,
        },
      ]);
    } finally {
      setIsStreaming(false);
    }
  };

  return {
    messages,
    input,
    setInput,
    isTyping,
    isStreaming,
    textareaRef,
    messagesEndRef,
    handleSend,
  };
}