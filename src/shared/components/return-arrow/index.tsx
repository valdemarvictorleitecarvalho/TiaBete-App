import { ArrowLeftIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import type { ReturnArrowProps } from "./@types";

import './return-arrow.css';

export const ReturnArrow = ({ onClick }: ReturnArrowProps) => {
    const navigate = useNavigate();

    const handleReturn = () => {
        if (onClick) onClick();
        else void navigate(-1);
    };

    return (
        <button className="return-arrow-button" onClick={handleReturn}>
            <ArrowLeftIcon size={36} />
        </button>
    );
}