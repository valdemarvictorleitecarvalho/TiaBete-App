import type { HeaderProps } from "./@types";
import { useNavigate } from "react-router-dom";

import "./header.css";

export function Header({
  leftComponent,
  title,
  highlight,
  showProfileButton = true,
}: Readonly<HeaderProps>) {
  const navigate = useNavigate();

  const shouldRenderTitle = title || highlight;

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          {leftComponent ?? (
            shouldRenderTitle && (
              <h1>
                {title && <span>{title} </span>}
                {highlight && (
                  <span className="header-user-bold">{highlight}</span>
                )}
              </h1>
            )
          )}
        </div>

        {showProfileButton && (
          <button
            onClick={() => navigate("/profile")}
            className="header-profile-button"
          >
            <img
              src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=100&h=100&fit=crop&crop=face"
              alt="Avatar"
            />
          </button>
        )}
      </div>
    </header>
  );
}
