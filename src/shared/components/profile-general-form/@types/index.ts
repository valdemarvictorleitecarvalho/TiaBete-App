export interface ProfileGeneralFormProps {
  value: {
    name: string;
    birthDate: string;
    email: string;
    password: string;
  };
  onChange: (data: ProfileGeneralFormProps["value"]) => void;
}