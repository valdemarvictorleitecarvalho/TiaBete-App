import type { AddContactFormProps } from './@types';

import './add-contact-form.css';

export function AddContactForm({ 
  name, setName, 
  phone, setPhone, 
  address, setAddress 
}: Readonly<AddContactFormProps>) {
  return (
    <div className="add-contact-form">
      <div className="form-group">
        <label>Nome do Contato</label>
        <input 
          type="text" 
          placeholder="Ex: Mãe, Pai, Vizinho..." 
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Telefone (WhatsApp)</label>
        <input 
          type="tel" 
          placeholder="Ex: 11 99999-9999" 
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Endereço (Opcional)</label>
        <input 
          type="text" 
          placeholder="Rua, número..." 
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </div>
    </div>
  );
}