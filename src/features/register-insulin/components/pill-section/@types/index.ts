export type PillSectionProps<T> = {
  title: string;
  options: PillOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

type PillOption<T> = {
  value: T;
  label: string;
  icon?: React.ReactNode;
};