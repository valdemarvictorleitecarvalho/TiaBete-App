export interface ProfileGeneralFormProps {
  value: {
    name: string;
    /** dd/mm/yyyy, as masked by the input. */
    birthDate: string;
    email: string;
    password: string;
  };
  onChange: (data: ProfileGeneralFormProps["value"]) => void;
}