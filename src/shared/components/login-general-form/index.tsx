import { EnvelopeSimpleIcon, LockKeyIcon } from "@phosphor-icons/react";
import { InputArea } from "@shared/components/input-area";
import { InputAreaType } from "@shared/components/input-area/@types";
import type { LoginFormProps } from "./@types";

import "./login-general-form.css";

export const LoginGeneralForm = ({ value, onChange }: LoginFormProps) => {
  const update = (field: string, fieldValue: string) => {
    const updated = { ...value, [field]: fieldValue };
    onChange(updated);
  };

  return (
    <div className="login-general-form">
      <InputArea
        icon={<EnvelopeSimpleIcon size={28} />}
        type={InputAreaType.EMAIL}
        placeholder="E-mail"
        value={value.email}
        onChange={(val) => update("email", val)}
      />

      <InputArea
        icon={<LockKeyIcon size={28} />}
        type={InputAreaType.PASSWORD}
        placeholder="Senha"
        value={value.password}
        onChange={(val) => update("password", val)}
      />
    </div>
  );
};
