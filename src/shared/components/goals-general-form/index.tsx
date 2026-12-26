import { InputArea } from "@shared/components/input-area";
import { UserMinusIcon, UserPlusIcon } from "@phosphor-icons/react";
import { InputAreaType } from "@shared/components/input-area/@types";
import type { GoalsFormProps } from "./@types";

import "./goals-general-form.css";

/** Target range inputs in mg/dL. 0 is shown as an empty field. Does not check that min < max. */
export const GoalsGeneralForm = ({ value, onChange }: GoalsFormProps) => {
  return (
    <div className="goals-general-form">
      <div className="goals-general-input-container">
        <p className="goals-general-input-title">Mínimo</p>
        <InputArea
          icon={<UserMinusIcon size={28} />}
          type={InputAreaType.NUMBER}
          placeholder="Meta mínima em mg/dL"
          value={String(value.min || "")}
          onChange={(v) => {
            const numeric = Number(v);
            if (numeric < 0) return;

            onChange({
              ...value,
              min: numeric,
            });
          }}
        />
      </div>

      <div className="goals-general-input-container">
        <p className="goals-general-input-title">Máximo</p>
        <InputArea
          icon={<UserPlusIcon size={28} />}
          type={InputAreaType.NUMBER}
          placeholder="Meta máxima em mg/dL"
          value={String(value.max || "")}
          onChange={(v) => {
            const numeric = Number(v);
            if (numeric < 0) return;

            onChange({
              ...value,
              max: numeric,
            });
          }}
        />
      </div>
    </div>
  );
};
