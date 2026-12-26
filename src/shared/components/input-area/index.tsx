import { IMaskInput } from "react-imask";
import { useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { InputAreaType, type InputAreaProps } from "./@types";
import "./input-area.css";

/**
 * Input with a leading icon. `DATE` is a masked text field (dd/mm/yyyy) whose placeholder
 * defaults to the birth date one; `PASSWORD` adds a visibility toggle.
 */
export const InputArea = ({
  icon,
  type = InputAreaType.TEXT,
  placeholder,
  value,
  onChange
}: Readonly<InputAreaProps>) => {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === InputAreaType.PASSWORD;
  const isDate = type === InputAreaType.DATE;

  return (
    <div className="input-wrapper">
      <span className="input-icon">{icon}</span>

      {isDate ? (
        <IMaskInput
          mask="00/00/0000"
          value={value}
          unmask={false}
          onAccept={(v) => onChange(v)}
          placeholder={placeholder ?? "Data de Nascimento"}
          className="onboarding-input"
        />
      ) : (
        <input
          type={isPassword && showPassword ? "text" : type}
          placeholder={placeholder}
          className={`onboarding-input ${
            isPassword ? "input-password" : ""
          }`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {isPassword && (
        <button
          type="button"
          className="password-toggle"
          onClick={() => setShowPassword((p) => !p)}
        >
          {showPassword ? <EyeIcon size={24} /> : <EyeSlashIcon size={24} />}
        </button>
      )}
    </div>
  );
};
