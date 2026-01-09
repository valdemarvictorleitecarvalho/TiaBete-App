import { CameraIcon, UserIcon } from "@phosphor-icons/react"

import './profile-general-avatar.css';

export const ProfileGeneralAvatar = () => {
    return (
        <div className="profile-general-avatar-wrapper">
            <div className="profile-general-avatar">
                <UserIcon size={56} weight="duotone" className="profile-general-avatar-icon" />
            </div>
            <button className="profile-general-avatar-button">
                <CameraIcon size={16} weight="bold" />
            </button>
        </div>
    )
}