import { EnvelopeSimpleIcon, LockKeyIcon } from "@phosphor-icons/react";
import { InputArea } from "@shared/components/input-area";
import { InputAreaType } from "@shared/components/input-area/@types";
import { useState } from "react";
import type { LoginFormProps } from "./@types";

import './login-general-form.css';

export const LoginGeneralForm = ({ onChange }: LoginFormProps) => {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const update = (field: string, value: string) => {
        const updated = { ...formData, [field]: value };
        setFormData(updated);
        onChange(updated); 
    };

    return (
        <div className="login-general-form">
            <InputArea
                icon={<EnvelopeSimpleIcon size={28} />}
                type={InputAreaType.EMAIL}
                placeholder="E-mail"
                value={formData.email}
                onChange={(value) => update("email", value)}
            />

            <InputArea
                icon={<LockKeyIcon size={28} />}
                type={InputAreaType.PASSWORD}
                placeholder="Senha"
                value={formData.password}
                onChange={(value) => update("password", value)}
            />
        </div>
    );
}