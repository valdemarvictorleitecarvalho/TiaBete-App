import { CalendarBlankIcon, EnvelopeSimpleIcon, LockKeyIcon, UserIcon } from "@phosphor-icons/react";
import { InputArea } from "@shared/components/input-area";
import { InputAreaType } from "@shared/components/input-area/@types";
import { useState } from "react";

import './onboarding-profile-form.css';

export const OnBoardingProfileForm = () => {
    const [formData, setFormData] = useState({
        name: "",
        birthDate: "",
        email: "",
        password: "",
      });

    return (
        <div className="onboarding-profile-form">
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
                icon={<EnvelopeSimpleIcon size={28} />}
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
    )
}