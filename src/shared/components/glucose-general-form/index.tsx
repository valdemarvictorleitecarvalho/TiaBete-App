import { DropIcon } from "@phosphor-icons/react";
import { InputArea } from "@shared/components/input-area";
import { InputAreaType } from "@shared/components/input-area/@types";
import type { GlucoseGeneralFormProps } from "./@types";

import './glucose-general-form.css';

/** Glucose input in mg/dL. Negative values are ignored; each change stamps `measuredAt` with now. */
export const GlucoseGeneralForm = ({
  value,
  onChange,
}: GlucoseGeneralFormProps) => {
  return (
    <div className="glucose-general-form">
      <InputArea
        icon={<DropIcon size={28} />}
        type={InputAreaType.NUMBER}
        placeholder="Glicemia atual em mg/dL"
        value={value.value.toString()}
        onChange={(v) => {
          const numeric = Number(v);
          if (numeric < 0) return;

          onChange({
            ...value,
            value: numeric,
            measuredAt: new Date().toISOString(),
          });
        }}
      />
    </div>
  );
};
