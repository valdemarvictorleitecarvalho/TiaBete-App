import { WhatsappLogoIcon, TrashIcon, UserCircleIcon } from "@phosphor-icons/react";
import type { SupportNetworkCardProps } from "./@types";

import './support-network-card.css';

export function SupportNetworkCard({ contact, onAlert, onDelete, style }: Readonly<SupportNetworkCardProps>) {
  return (
    <div className="support-network-card" style={style}>
      <div className="network-card-icon">
        <UserCircleIcon size={32} />
      </div>

      <div className="network-card-info">
        <div className="network-card-header">
          <h3>{contact.name}</h3>
        </div>
        
        <p className="network-card-detail">{contact.phone}</p>
        {contact.address && (
          <p className="network-card-detail address">{contact.address}</p>
        )}
      </div>

      <div className="network-card-actions">
        <button 
          className="btn-action-support-network alert" 
          onClick={() => onAlert(contact)}
          title="Pedir ajuda no WhatsApp"
        >
          <WhatsappLogoIcon size={20} />
        </button>
        
        <button 
          className="btn-action-support-network delete" 
          onClick={() => onDelete(contact.id)}
          title="Remover contato"
        >
          <TrashIcon size={20} />
        </button>
      </div>
    </div>
  );
}