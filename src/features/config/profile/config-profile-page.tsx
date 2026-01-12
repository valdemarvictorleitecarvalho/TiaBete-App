import { ReturnArrow } from "@shared/components/return-arrow";
import { Header } from "@shared/components/header";
import { ProfileGeneralAvatar } from "@shared/components/profile-general-avatar";
import { ProfileGeneralForm } from "@shared/components/profile-general-form";
import { ConfirmButton } from "@shared/components/confirm-button";
import { useConfigProfile } from "./hooks/use-config-profile";
import { ErrorToast } from "@shared/components/error-toast";

import "./config-profile-page.css";

export const ConfigProfilePage = () => {
  const { 
    formData, 
    setFormData,
    setAvatarFile, 
    save, 
    loading, 
    saving, 
    error 
  } = useConfigProfile();

  return (
    <>
      <Header leftComponent={<ReturnArrow />} showProfileButton={false} />

      <div className="config-profile-container">
        <div className="config-profile-content">
          <h1 className="config-profile-title">Quem é você?</h1>
            <ProfileGeneralAvatar onFileSelect={setAvatarFile} />

            <ProfileGeneralForm 
              value={formData}
              onChange={setFormData}
            />
        </div>

        <div className="continue-button-profile-config">
          <ConfirmButton onClick={save} labelButton="Finalizar" disabled={saving || loading} />
        </div>

        {error && <ErrorToast message={error} />}
      </div>
    </>
  );
};
