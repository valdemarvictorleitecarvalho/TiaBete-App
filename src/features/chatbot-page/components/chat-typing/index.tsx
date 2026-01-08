import tiabeteLogo from "@assets/tiabetelogorender.png";

import './chat-typing.css';

export const ChatTyping = () => {
  return (
    <div className="chat-typing">
      <div className="chat-bot-icon">
        <img src={tiabeteLogo} alt="tiabete-logo" />
      </div>
      <div className="typing-dots">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
