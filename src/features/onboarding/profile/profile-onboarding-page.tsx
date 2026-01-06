import { useState } from "react";
import {
  UserIcon,
  CalendarBlankIcon,
  EnvelopeIcon,
  LockKeyIcon,
} from "@phosphor-icons/react";
import { StepIndicator } from "@shared/components/step-indicator";
import { OnBoardingAvatar } from "./components/avatar";
import { InputArea } from "@shared/components/input-area";
import { InputAreaType } from "@shared/components/input-area/@types";
import { ConfirmButton } from "@shared/components/confirm-button";

import "./profile-onboarding-page.css";

export const ProfileOnBoardingPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    birthDate: "",
    email: "",
    password: "",
  });

  return (
    <div className="onboarding-container">
      <StepIndicator totalSteps={4} currentStep={0} />

      <div className="onboarding-content">
        <h1 className="onboarding-title">Quem é você?</h1>
        <OnBoardingAvatar />

        <div className="onboarding-form">
            <InputArea
                icon={<UserIcon size={28} />}
                placeholder="Nome Completo"
                value={formData.name}
                onChange={(value) => setFormData({ ...formData, name: value })}
            />

            <InputArea
                icon={<CalendarBlankIcon size={28} />}
                type={InputAreaType.DATE}
                placeholder="Data de Nascimento"
                value={formData.birthDate}
                onChange={(value) => setFormData({ ...formData, birthDate: value })}
            />

            <InputArea
                icon={<EnvelopeIcon size={28} />}
                type={InputAreaType.EMAIL}
                placeholder="Email"
                value={formData.email}
                onChange={(value) => setFormData({ ...formData, email: value })}
            />

            <InputArea
                icon={<LockKeyIcon size={28} />}
                type={InputAreaType.PASSWORD}
                placeholder="Senha"
                value={formData.password}
                onChange={(value) => setFormData({ ...formData, password: value })}
            />
        </div>
      </div>

      <div className="continue-button-onboarding">
        <ConfirmButton urlToNavigate="/onboarding/sensor" labelButton="Continuar" />
      </div>
    </div>
  );
};
