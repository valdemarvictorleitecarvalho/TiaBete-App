import { Header } from "@shared/components/header";
import { ReturnArrow } from "@shared/components/return-arrow";
import { ConfirmButton } from "@shared/components/confirm-button";
import { ErrorToast } from "@shared/components/error-toast";
import { SupportNetworkCard } from "./components/support-network-card";
import { AddContactForm } from "./components/add-contact-form";
import { useSupportNetwork } from "./hooks/use-support-network";

import './support-network-page.css';

export const ConfigSupportNetworkPage = () => {
  const { 
    contacts, 
    isAdding, 
    openForm,
    closeForm,
    loading,
    loadFailed,
    saving,
    error,
    formState,
    addContact,
    removeContact,
    sendEmergencyMessage
  } = useSupportNetwork();

  if (isAdding) {
    return (
      <div className="support-network-page">
        <Header 
          leftComponent={
            <ReturnArrow onClick={closeForm} />
          } 
          showProfileButton={false} 
        />

        <div className="support-network-container">
          <div className="support-network-content">
            <h1 className="support-network-title">Novo Contato</h1>
            <p className="support-network-description">
              Cadastre as informações de quem você poderá chamar no WhatsApp para pedir ajuda em caso de emergência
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
              disabled={saving} 
            />
          </div>

          {error && <ErrorToast message={error} />}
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

          <p className="support-network-description">
            Use o botão do WhatsApp de cada contato para pedir ajuda.
          </p>
        </div>

        <div className="contacts-list-wrapper">
          {contacts.length === 0 && !loading && !loadFailed ? (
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
          <ConfirmButton onClick={openForm} labelButton="Novo Contato" disabled={loading} />
        </div>

        {error && <ErrorToast message={error} />}
      </div>
    </div>
  );
};