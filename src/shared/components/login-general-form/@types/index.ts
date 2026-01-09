export type LoginFormProps = {
  onChange: (data: LoginFormValues) => void;
};

type LoginFormValues = {
  email: string;
  password: string;
};