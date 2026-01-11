import { EnvelopeSimpleIcon, LockKeyIcon } from "@phosphor-icons/react";
import { InputArea } from "@shared/components/input-area";
import { InputAreaType } from "@shared/components/input-area/@types";
import type { SensorFormProps } from "./@types";

import "./sensor-general-form.css";

export const SensorGeneralForm = ({ value, onChange }: SensorFormProps) => {
  const update = (field: keyof typeof value, newValue: string) => {
    onChange({
      ...value,
      [field]: newValue,
    });
  };

  return (
    <div className="sensor-general-form">
      <InputArea
        icon={<EnvelopeSimpleIcon size={28} />}
        type={InputAreaType.EMAIL}
        placeholder="E-mail do LibreLinkUp"
        value={value.emailLibreLinkUp}
        onChange={(val) => update("emailLibreLinkUp", val)}
      />

      <InputArea
        icon={<LockKeyIcon size={28} />}
        type={InputAreaType.PASSWORD}
        placeholder="Senha"
        value={value.passwordLibreLinkUp}
        onChange={(val) => update("passwordLibreLinkUp", val)}
      />
    </div>
  );
};
