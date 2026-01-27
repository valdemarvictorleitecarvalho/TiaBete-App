import { MapPinIcon, UserIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { InputArea } from "@shared/components/input-area";
import { InputAreaType } from "@shared/components/input-area/@types";
import type { AddContactFormProps } from './@types';

import './add-contact-form.css';

export function AddContactForm({ 
  name, setName, 
  phone, setPhone, 
  address, setAddress 
}: Readonly<AddContactFormProps>) {
  return (
    <div className="add-contact-form">
      
      <InputArea
        icon={<UserIcon size={28} weight="duotone" />}
        type={InputAreaType.TEXT}
        placeholder="Nome do Contato"
        value={name}
        onChange={setName}
      />

      <InputArea
        icon={<WhatsappLogoIcon size={28} weight="regular" />}
        type={InputAreaType.TEXT} 
        placeholder="WhatsApp (Com DDD)"
        value={phone}
        onChange={setPhone}
      />

      <InputArea
        icon={<MapPinIcon size={28} weight="regular" />}
        type={InputAreaType.TEXT}
        placeholder="Endereço"
        value={address}
        onChange={setAddress}
      />

    </div>
  );
}