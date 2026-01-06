import { EnvelopeSimpleIcon, LockKeyIcon } from "@phosphor-icons/react";
import { InputArea } from "@shared/components/input-area";
import { InputAreaType } from "@shared/components/input-area/@types";
import { useState } from "react";
import type { SensorFormProps } from "./@types";

import './onboarding-sensor-form.css';

export const OnBoardingSensorForm = ({ onChange }: SensorFormProps) => {
    const [formData, setFormData] = useState({
        emailLibreLinkUp: "",
        passwordLibreLinkUp: "",
    });

    const update = (field: string, value: string) => {
        const updated = { ...formData, [field]: value };
        setFormData(updated);
        onChange(updated); 
    };

    return (
        <div className="onboarding-sensor-form">
            <InputArea
                icon={<EnvelopeSimpleIcon size={28} />}
                type={InputAreaType.EMAIL}
                placeholder="E-mail do LibreLinkUp"
                value={formData.emailLibreLinkUp}
                onChange={(value) => update("emailLibreLinkUp", value)}
            />

            <InputArea
                icon={<LockKeyIcon size={28} />}
                type={InputAreaType.PASSWORD}
                placeholder="Senha"
                value={formData.passwordLibreLinkUp}
                onChange={(value) => update("passwordLibreLinkUp", value)}
            />
        </div>
    );
}