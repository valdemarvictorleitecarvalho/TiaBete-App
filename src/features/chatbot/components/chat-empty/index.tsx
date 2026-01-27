import tiabeteLogo from "@assets/tiabetelogorender.png";
import type { ChatEmptyProps } from "./@types";

import './chat-empty.css';

export const ChatEmpty = ({ suggestions, onSelect }: Readonly<ChatEmptyProps>) => {
  return (
    <div className="chat-empty">
      <div className="chat-empty-header">
        <div className="chat-empty-icon">
          <img src={tiabeteLogo} alt="tiabete-logo" />
        </div>

        <p>
          Tire suas dúvidas em tempo real. Informações sobre contagem de
          carboidratos, insulina, cuidados imediatos em situações de risco e mais.
        </p>
      </div>

      <div className="chat-suggestions">
        {suggestions.map((text, i) => (
          <button 
            key={i} 
            onClick={() => onSelect(text)}
            style={{ '--i': i } as React.CSSProperties}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
