import { useNavigate } from "react-router-dom";
import type { ConfirmButtonProps } from "./@types";

import './confirm-button.css';

export const ConfirmButton = ({ urlToNavigate, labelButton, onClick, disabled }: ConfirmButtonProps) => {
    const navigate = useNavigate();

    const handleContinue = () => {
        if (onClick) {
        onClick();
        return;
        }

        if (urlToNavigate) {
        void navigate(urlToNavigate);
        }
    };

    return (
        <button className="confirm-button" onClick={handleContinue} disabled={disabled}>
        {labelButton}
        </button>
    );
}