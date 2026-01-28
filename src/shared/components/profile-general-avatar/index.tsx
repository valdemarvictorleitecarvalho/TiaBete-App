import { CameraIcon, UserIcon } from "@phosphor-icons/react"
import { useProfileAvatar } from "@shared/hooks/use-profile-avatar";
import type { ProfileGeneralProps } from "./@types";

import './profile-general-avatar.css';

export const ProfileGeneralAvatar = ({ onFileSelect }: ProfileGeneralProps) => {
    const {
        avatarUrl,
        fileInputRef,
        openFilePicker,
        handleFileChange,
    } = useProfileAvatar(onFileSelect);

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
                    <UserIcon 
                        size={86} 
                        weight="duotone" 
                        className="profile-general-avatar-icon" 
                    />
                )}
            </div>

            <button 
                type="button"
                className="profile-general-avatar-button"
                onClick={openFilePicker}
            >
                <CameraIcon size={18} weight="bold" />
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