import { menuCommunityItems, menuMyHealthItems, menuPreferencesItems } from "./@constants";
import { LogoutButton } from "./components/logout-button";
import { ProfileUser } from "./components/profile-user";
import { ProfileMenuSection } from "./components/profile-menu-section";
import { ReturnArrow } from "@shared/components/return-arrow";
import { Header } from "@shared/components/header";

import "./profile-page.css";

export const ProfilePage = () => {
  return (
    <div className="profile-page">
      <div className="profile-upper">
        <Header leftComponent={<ReturnArrow />} showProfileButton={false} />
        <ProfileUser />
      </div>

      <main className="profile-content">
        <div className="profile-community">
          <ProfileMenuSection
            title="Comunidade"
            items={menuCommunityItems}
          />
        </div>

        <ProfileMenuSection
          title="Minha Saúde"
          items={menuMyHealthItems}
        />

        <div className="profile-preferences">
            <ProfileMenuSection
              title="Preferências"
              items={menuPreferencesItems}
            />
        </div>

        <LogoutButton />
      </main>
    </div>
  );
}
