import { QuestionIcon } from "@phosphor-icons/react";
import type { HelpButtonProps } from "./@types";

import './help-button.css';

export const HelpButton = ({ onClick, helpLabel }: HelpButtonProps) => {
  return (
    <button className="help-link-btn" onClick={onClick} type="button">
      <QuestionIcon size={18} weight="bold" />
      <span>{helpLabel}</span>
    </button>
  );
};