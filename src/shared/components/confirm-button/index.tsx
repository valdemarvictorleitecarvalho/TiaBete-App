import { useNavigate } from "react-router-dom";
import type { ConfirmButtonProps } from "./@types";

import './confirm-button.css';

export const ConfirmButton = ({ urlToNavigate, labelButton }: ConfirmButtonProps) => {
    const navigate = useNavigate();

    const handleContinue = () => {
        navigate(urlToNavigate);
    };

    return (
        <button className="confirm-button" onClick={handleContinue}>
            {labelButton}
        </button>
    )
}