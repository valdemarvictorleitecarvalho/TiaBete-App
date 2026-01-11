import { GoogleLogoIcon, EnvelopeSimpleIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@shared/hooks/use-auth";

import "./login-page.css";

export const LoginPage = () => {
  const navigate = useNavigate();

  const { signInWithGoogle, loading } = useAuth();

  return (
    <div className="login-container">
          <div>
            <h1 className="login-title">TiaBete</h1>
            <p className="login-subtitle">App</p>
          </div>

      <div className="login-card">
        <button 
          className="login-button" 
          onClick={signInWithGoogle}
          disabled={loading}
        >
          <GoogleLogoIcon size={24} weight="bold" className="google-icon" />
          Login with Google
        </button>

        <button
          onClick={() => navigate("/onboarding/login")}
          className="login-button"
        >
          <EnvelopeSimpleIcon size={24} />
          Login with E-mail
        </button>
      </div>
    </div>
  );
}
