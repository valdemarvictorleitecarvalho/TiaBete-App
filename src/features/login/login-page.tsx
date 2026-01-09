import { GoogleLogoIcon, EnvelopeSimpleIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import "./login-page.css";

export const LoginPage = () => {
  const navigate = useNavigate();

  return (
    <div className="login-container">
          <div>
            <h1 className="login-title">TiaBete</h1>
            <p className="login-subtitle">App</p>
          </div>

      <div className="login-card">
        <button className="login-button">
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
