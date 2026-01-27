import { CalendarBlankIcon, EnvelopeSimpleIcon, LockKeyIcon, UserIcon } from "@phosphor-icons/react";
import { InputArea } from "@shared/components/input-area";
import { InputAreaType } from "@shared/components/input-area/@types";
import type { ProfileGeneralFormProps } from "./@types";

import './profile-general-form.css';

export const ProfileGeneralForm = ({ value, onChange }: ProfileGeneralFormProps) => {
    return (
        <div className="profile-general-form">
            <InputArea
                icon={<UserIcon size={28} weight="duotone" />}
                placeholder="Nome Completo"
                value={value.name}
                onChange={(v) => onChange({ ...value, name: v })}
            />

            <InputArea
                icon={<CalendarBlankIcon size={28} />}
                type={InputAreaType.DATE}
                placeholder="Data de Nascimento"
                value={value.birthDate}
                onChange={(v) => onChange({ ...value, birthDate: v })}
            />

            <InputArea
                icon={<EnvelopeSimpleIcon size={28} />}
                type={InputAreaType.EMAIL}
                placeholder="Email"
                value={value.email}
                onChange={(v) => onChange({ ...value, email: v })}
            />

            <InputArea
                icon={<LockKeyIcon size={28} />}
                type={InputAreaType.PASSWORD}
                placeholder="Senha"
                value={value.password}
                onChange={(v) => onChange({ ...value, password: v })}
            />
        </div>
    )
}