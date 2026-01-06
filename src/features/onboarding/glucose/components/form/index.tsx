import { DropIcon } from "@phosphor-icons/react";
import { InputArea } from "@shared/components/input-area";
import { InputAreaType } from "@shared/components/input-area/@types";
import { useState } from "react";

import './onboarding-glucose-form.css';

export const OnBoardingGlucoseForm = () => {
    const [formData, setFormData] = useState({
        currentGlucose: "",
    });

    return (
        <div className="onboarding-glucose-form">
            <InputArea
                icon={<DropIcon size={28} />}
                type={InputAreaType.NUMBER}
                placeholder="Glicemia atual em mg/dL"
                value={formData.currentGlucose}
                onChange={(value) => {
                    const numeric = Number(value)

                    if (numeric < 0) return

                    setFormData({
                        ...formData,
                        currentGlucose: value
                    })
                }}
            />
        </div>
    );
}