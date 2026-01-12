import { useAuth } from '@shared/hooks/use-auth';
import { UserIcon } from '@phosphor-icons/react';

import './profile-user.css';

export const ProfileUser = () => {
  const { user } = useAuth();

  const avatarUrl = user?.user_metadata?.avatar_url;
  const fullName = user?.user_metadata?.name ?? "";
  const firstName = fullName.trim().split(" ")[0];

  return (
    <div className="profile-user">
      <h1 className="profile-title">Perfil</h1>

      <div className="profile-avatar">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="avatar-my-profile"
          />
        ) : (
          <UserIcon 
            size={80} 
            weight="duotone" 
            className="profile-avatar-placeholder"
          />
        )}
      </div>

      <p className="profile-name">{firstName}</p>
    </div>
  );
};