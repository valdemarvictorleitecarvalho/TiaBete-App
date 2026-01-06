import type { ReactNode } from "react";

export type InputAreaProps = {
  icon: ReactNode;
  type?: InputAreaType;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
};

export enum InputAreaType {
  TEXT = "text",
  EMAIL = "email",
  PASSWORD = "password",
  DATE = "date",
  NUMBER = "number",
}