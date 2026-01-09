import { useNavigate } from "react-router-dom";
import { CaretRightIcon } from "@phosphor-icons/react";
import type { ProfileMenuItemProps } from "./@types";

import './profile-menu-item.css'

export const ProfileMenuItem = ({
  label,
  path,
  icon: Icon,
  hasDivider,
}: ProfileMenuItemProps) => {
  const navigate = useNavigate();

  return (
    <button
      className={`profile-menu-item ${hasDivider ? "with-divider" : ""}`}
      onClick={() => navigate(path)}
    >
      <div className="profile-menu-left">
        <Icon size={24} />
        <span>{label}</span>
      </div>

      <CaretRightIcon size={24} />
    </button>
  );
};
