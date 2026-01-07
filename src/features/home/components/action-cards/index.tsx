import { CallBellIcon, SyringeIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { ActionCard } from "./components/action-card";

import "./action-cards.css";

export function ActionCards() {
  const navigate = useNavigate();

  return (
    <div className="action-cards-grid">
      <ActionCard
        icon={<CallBellIcon size={49} weight="regular" color="#02A0DB" />}
        label={"Registrar<br/>Refeição"}
        onClick={() => navigate("/register-meal")}
      />

      <ActionCard
        icon={<SyringeIcon size={49} weight="regular" color="#02A0DB" />}
        label={"Registrar<br/>Insulina"}
        onClick={() => navigate("/register-insulin")}
      />
    </div>
  );
}
