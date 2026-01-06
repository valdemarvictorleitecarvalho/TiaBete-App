import { XCircleIcon } from "@phosphor-icons/react";
import type { ErrorToastProps } from "./@types";

import './error-toast.css';

export const ErrorToast = ({ message }: ErrorToastProps) => {
    return (
        <div className="error-banner">
            <XCircleIcon size={30} weight="fill" className="error-icon" />
            <span className="error-text">{message}</span>
        </div>
    );
}