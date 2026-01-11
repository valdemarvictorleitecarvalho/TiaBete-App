export type LoginFormProps = {
  value: LoginFormValues;
  onChange: (value: { email: string; password: string }) => void;
};

export type LoginFormValues = {
  email: string;
  password: string;
};