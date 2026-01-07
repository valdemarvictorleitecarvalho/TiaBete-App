import type { DateLabelProps } from "./@types";

import "./data-label.css";

export function DateLabel({ date }: Readonly<DateLabelProps>) {
  return <p className="insulin-date">{date}</p>;
}