export type GlucoseGeneralFormProps = {
  value: GlucoseFormData;
  onChange: (data: GlucoseFormData) => void;
};

export type GlucoseFormData = {
  value: number; 
  measuredAt: string; 
}