import { CameraIcon, UserIcon } from "@phosphor-icons/react"

import './profile-general-avatar.css';
import { useProfileAvatar } from "@shared/hooks/use-profile-avatar";

export const ProfileGeneralAvatar = () => {
    const {
        avatarUrl,
        fileInputRef,
        openFilePicker,
        handleFileChange,
    } = useProfileAvatar();

    return (
        <div className="profile-general-avatar-wrapper">
            <div className="profile-general-avatar">
                {avatarUrl ? (
                    <img
                        src={avatarUrl}
                        alt="Avatar"
                        className="profile-general-avatar-image"
                    />
                    ) : (
                    <UserIcon size={56} weight="duotone" className="profile-general-avatar-icon" />
                )}
            </div>

            <button 
                type="button"
                className="profile-general-avatar-button"
                onClick={openFilePicker}
            >
                <CameraIcon size={16} weight="bold" />
            </button>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={handleFileChange}
            />
        </div>
    )
}