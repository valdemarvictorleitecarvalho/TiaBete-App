import { useNavigate } from "react-router-dom";

import './logout-button.css';

export const LogoutButton = () => {
  const navigate = useNavigate();

  return (
    <button
      className="profile-logout"
      onClick={() => navigate("/")}
    >
      <span>Sair da Conta</span>
    </button>
  );
};