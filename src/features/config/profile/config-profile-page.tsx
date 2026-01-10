import { ReturnArrow } from "@shared/components/return-arrow";
import { Header } from "@shared/components/header";
import { ProfileGeneralAvatar } from "@shared/components/profile-general-avatar";
import { ProfileGeneralForm } from "@shared/components/profile-general-form";
import { ConfirmButton } from "@shared/components/confirm-button";

import "./config-profile-page.css";

export const ConfigProfilePage = () => {

  return (
    <>
      <Header leftComponent={<ReturnArrow />} showProfileButton={false} />

      <div className="config-profile-container">
        <div className="config-profile-content">
          <h1 className="config-profile-title">Quem é você?</h1>
          <ProfileGeneralAvatar />

          <ProfileGeneralForm />
        </div>

        <div className="continue-button-profile-config">
          <ConfirmButton urlToNavigate="/profile" labelButton="Finalizar" />
        </div>
      </div>
    </>
  );
};
