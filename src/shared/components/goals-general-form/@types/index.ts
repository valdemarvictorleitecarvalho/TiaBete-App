export type GoalsFormProps = {
  value: GoalsFormData;
  onChange: (data: GoalsFormData) => void;
};

export type GoalsFormData = {
  min: number;
  max: number;
};