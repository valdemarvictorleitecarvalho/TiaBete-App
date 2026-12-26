import { useNavigate } from "react-router-dom";
import { useAuth } from "@shared/hooks/use-auth";

import './logout-button.css';

export const LogoutButton = () => {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    void navigate("/"); 
  };

  return (
    <button
      className="profile-logout"
      onClick={handleLogout}
    >
      <span>Sair da Conta</span>
    </button>
  );
};