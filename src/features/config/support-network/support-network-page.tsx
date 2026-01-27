import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { ConfirmButton } from "@shared/components/confirm-button";
import { WarningCircleIcon } from "@phosphor-icons/react";
import { SupportNetworkCard } from "./components/support-network-card";
import { AddContactForm } from "./components/add-contact-form";
import { useSupportNetwork } from "./hooks/use-support-network";

import './support-network-page.css';

export const ConfigSupportNetworkPage = () => {
  const { 
    contacts, 
    isAdding, 
    setIsAdding, 
    loading,
    formState,
    addContact,
    removeContact,
    sendEmergencyMessage,
    alertAll
  } = useSupportNetwork();

  if (isAdding) {
    return (
      <div className="support-network-page">
        <Header 
          leftComponent={
            <button className="btn-back-clean" onClick={() => setIsAdding(false)}>
              <ReturnArrow onClick={() => setIsAdding(false)} />
            </button>
          } 
          showProfileButton={false} 
        />

        <div className="support-network-container">
          <div className="support-network-content">
            <h1 className="support-network-title">Novo Contato</h1>
            <p className="support-network-description">
              Cadastre as informações de quem receberá sua localização e pedido de ajuda em caso de emergência
            </p>

            <AddContactForm 
              name={formState.newName} setName={formState.setNewName}
              phone={formState.newPhone} setPhone={formState.setNewPhone}
              address={formState.newAddress} setAddress={formState.setNewAddress}
            />
          </div>

          <div className="support-action-wrapper">
            <ConfirmButton 
              onClick={addContact} 
              labelButton="Adicionar Contato"
              disabled={loading} 
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="support-network-page">
      <Header leftComponent={<ReturnArrow />} showProfileButton={false} />

      <div className="support-network-container">
        <div className="support-network-content header-mode">
          <h1 className="support-network-title">Rede de Apoio</h1>
          <p className="support-network-description">
            Crie sua lista de confiança. Adicione pessoas próximas que podem te ajudar em caso de emergência
          </p>

          {contacts.length > 0 && (
            <button className="emergency-alert-all-btn" onClick={alertAll}>
              <div className="pulse-ring"></div>
              <WarningCircleIcon size={32} weight="fill" />
              <span>ALERTA DE EMERGÊNCIA (TODOS)</span>
            </button>
          )}
        </div>

        <div className="contacts-list-wrapper">
          {contacts.length === 0 ? (
            <div className="empty-contacts">
              <p>Você ainda não tem contatos de emergência cadastrados.</p>
            </div>
          ) : (
            contacts.map((contact, index) => (
              <SupportNetworkCard 
                key={contact.id} 
                contact={contact}
                onAlert={sendEmergencyMessage}
                onDelete={removeContact}
                style={{ '--i': index } as React.CSSProperties}
              />
            ))
          )}
        </div>

        <div className="support-action-wrapper">
          <ConfirmButton onClick={() => setIsAdding(true)} labelButton="Novo Contato" />
        </div>
      </div>
    </div>
  );
};