import { useState } from "react";
import { LightbulbIcon, PaperPlaneRightIcon } from "@phosphor-icons/react";
import type { NewPostPageProps } from "./@types";
import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { postPrompts } from "./@constants"; // Importe a nova lista

import "./new-post-page.css";

export const NewPostPage = ({ onBack, onSubmit }: NewPostPageProps) => {
  const [text, setText] = useState("");

  const [displayPrompts] = useState(() => {
    const shuffled = [...postPrompts].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 5);
  });

  const handlePromptClick = (prompt: string) => {
    setText((prev) => (prev ? prev + " " + prompt : prompt) + " ");
    
  };

  return (
    <div className="new-post-page">
      <Header leftComponent={<ReturnArrow onClick={onBack} />}/>

      <header className="new-post-header">
        <h2>Novo Tópico</h2>
      </header>

      <div className="new-post-body">
        <div className="post-prompts-container">
          <p className="prompts-title">
            <LightbulbIcon size={16} weight="bold" />
            <span>Sem ideias? Tente começar com:</span>
          </p>
          
          <div className="prompts-list">
            {displayPrompts.map((prompt, index) => (
              <button 
                key={prompt} 
                className="prompt-chip"
                onClick={() => handlePromptClick(prompt)}
                style={{ '--i': index } as React.CSSProperties}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="input-wrapper-new-post">
          <textarea
            placeholder="Escreva sua publicação..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={1000}
            autoFocus
          />
          
          <div className="new-post-footer">
            <span className="char-count">{text.length}/1000</span>
            <button 
              className="submit-post-btn"
              onClick={() => text.trim() && onSubmit(text)}
              disabled={!text.trim()}
            >
              <PaperPlaneRightIcon size={24} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}