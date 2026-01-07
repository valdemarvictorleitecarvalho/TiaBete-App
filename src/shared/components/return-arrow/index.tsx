import { ArrowLeftIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";

import './return-arrow.css';

export const ReturnArrow = () => {
    const navigate = useNavigate();

    return (
        <button className="return-arrow-button" onClick={() => navigate(-1)}>
            <ArrowLeftIcon size={36} />
        </button>
    );
}