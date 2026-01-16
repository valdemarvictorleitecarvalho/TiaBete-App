import { EnvelopeSimpleIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@shared/hooks/use-auth";
import { useState } from "react";

import bgImage1 from "@assets/backgroundtiabete1.png";
import bgImage2 from "@assets/backgroundtiabete2.png";
import bgImage3 from "@assets/backgroundtiabete3.png";
import logoImage from "@assets/logotiabetewhite.png";     
import googleIcon from "@assets/ssogoogleicon.png";

import "./login-page.css";

export const LoginPage = () => {
  const navigate = useNavigate();
  const { signInWithGoogle, loading } = useAuth();

  const backgrounds = [bgImage1, bgImage2, bgImage3];

  const [selectedBackground] = useState(() => {
    const randomIndex = Math.floor(Math.random() * backgrounds.length);
    return backgrounds[randomIndex];
  });

  return (
    <div 
      className="login-container" 
      style={{ backgroundImage: `url(${selectedBackground})` }}
    >
      <div className="login-overlay">
        <div className="login-header">
          <img src={logoImage} alt="TiaBete App" className="app-logo" />
        </div>

        <div className="login-actions">
          <button 
            className="login-button google-btn" 
            onClick={signInWithGoogle}
            disabled={loading}
          >
            <div className="icon-wrapper">
              <img
                src={googleIcon}
                alt="Google SSO"
                className="google-icon"
              />
            </div>
            <span>Entre com Google</span>
          </button>

          <button
            onClick={() => navigate("/onboarding/login")}
            className="login-button email-btn"
          >
            <div className="icon-wrapper">
              <EnvelopeSimpleIcon size={31} weight="regular" />
            </div>
            <span>Entre com E-mail</span>
          </button>
        </div>
      </div>
    </div>
  );
};
