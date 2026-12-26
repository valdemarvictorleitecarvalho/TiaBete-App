import { useMemo, useRef, useState } from "react";
import { sendMessage } from "../services/chat-api";
import { useAutoResizeTextarea } from "./use-auto-resize-text-area";
import { useAutoScroll } from "./use-auto-scroll";
import { delay, isSafeMDToChatRender } from "../utils"; 
import type { Message } from "../@types";

/**
 * Chat state, kept only in memory: the conversation is lost when the page unmounts.
 * The server returns the whole answer at once; the "streaming" is a typing effect done on the client.
 * A failed request becomes a bot message instead of an error for the caller.
 */
export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useAutoResizeTextarea({ ref: textareaRef, value: input });
  const scrollDeps = useMemo(() => [messages, isTyping, isStreaming], [messages, isTyping, isStreaming]);
  useAutoScroll({ ref: messagesEndRef, deps: scrollDeps });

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
      
      /** Limit of extra characters revealed at once while waiting for the Markdown to be renderable. */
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