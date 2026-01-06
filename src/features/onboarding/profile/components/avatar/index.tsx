import { CameraIcon, UserIcon } from "@phosphor-icons/react"

import './onboarding-profile-avatar.css';

export const OnBoardingProfileAvatar = () => {
    return (
        <div className="avatar-wrapper">
            <div className="avatar">
                <UserIcon size={56} weight="duotone" className="avatar-icon" />
            </div>
            <button className="avatar-button">
                <CameraIcon size={16} weight="bold" />
            </button>
        </div>
    )
}