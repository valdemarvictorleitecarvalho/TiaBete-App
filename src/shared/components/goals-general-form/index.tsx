import { useState } from 'react';
import { InputArea } from '@shared/components/input-area';
import { UserMinusIcon, UserPlusIcon } from '@phosphor-icons/react';
import { InputAreaType } from '@shared/components/input-area/@types';

import './goals-general-form.css';

export const GoalsGeneralForm = () => {
    const [formData, setFormData] = useState({
        minGlucose: "",
        maxGlucose: "",
    });

    return (
        <div className="goals-general-form">
            <div className="goals-general-input-container">
                <p className="goals-general-input-title">Mínimo</p>
                <InputArea
                    icon={<UserMinusIcon size={28} />}
                    type={InputAreaType.NUMBER}
                    placeholder="Meta mínima em mg/dL"
                    value={formData.minGlucose}
                    onChange={(value) => {
                        const numeric = Number(value)

                        if (numeric < 0) return

                        setFormData({
                            ...formData,
                            minGlucose: value
                        })
                    }}
                />
            </div>

            <div className="goals-general-input-container">
                <p className="goals-general-input-title">Máximo</p>
                <InputArea
                    icon={<UserPlusIcon size={28} />}
                    type={InputAreaType.NUMBER}
                    placeholder="Meta máxima em mg/dL"
                    value={formData.maxGlucose}
                    onChange={(value) => {
                        const numeric = Number(value)

                        if (numeric < 0) return

                        setFormData({
                            ...formData,
                            maxGlucose: value
                        })
                    }}
                />
            </div>
        </div>
    );
}