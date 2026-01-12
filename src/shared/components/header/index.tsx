import type { HeaderProps } from "./@types";
import { useNavigate } from "react-router-dom";
import { UserIcon } from "@phosphor-icons/react";
import { useAuth } from "@shared/hooks/use-auth";

import "./header.css";

export function Header({
  leftComponent,
  title,
  highlight,
  showProfileButton = true,
}: Readonly<HeaderProps>) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const shouldRenderTitle = title || highlight;
  const displayAvatar = user?.user_metadata?.avatar_url;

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
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt="Avatar"
                className="header-avatar-image"
              />
            ) : (
              <UserIcon
                size={32}
                weight="duotone"
                className="header-avatar-icon"
              />
            )}
          </button>
        )}
      </div>
    </header>
  );
}
