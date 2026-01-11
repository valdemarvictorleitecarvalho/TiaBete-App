export type SensorFormProps = {
  value: SensorFormValues;
  onChange: (data: SensorFormValues) => void;
};

export type SensorFormValues = {
  emailLibreLinkUp: string;
  passwordLibreLinkUp: string;
};