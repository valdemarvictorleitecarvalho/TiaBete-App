export type ConfirmButtonProps = {
  labelButton: string;
  /** Ignored when `onClick` is given. */
  urlToNavigate?: string;
  onClick?: () => void;
  disabled?: boolean;
};
