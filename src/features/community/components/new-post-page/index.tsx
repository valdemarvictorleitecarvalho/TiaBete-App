import { useState } from "react";
import { PaperPlaneRightIcon } from "@phosphor-icons/react";
import type { NewPostPageProps } from "./@types";
import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";

import "./new-post-page.css";

export const NewPostPage = ({ onBack, onSubmit }: NewPostPageProps) => {
  const [text, setText] = useState("");

  return (
    <div className="new-post-page">
      <Header leftComponent={<ReturnArrow onClick={onBack} />}/>

      <header className="new-post-header">
        <h2>Nova Publicação</h2>
      </header>

      <div className="new-post-body">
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