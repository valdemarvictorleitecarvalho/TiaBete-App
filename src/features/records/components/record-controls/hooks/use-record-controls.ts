import { useRef } from "react";
import type { RecordControlsProps } from "../@types";

function isHTMLInputElement(el: unknown): el is HTMLInputElement {
  return el instanceof HTMLInputElement;
}

type UseRecordControlsProps = Pick<RecordControlsProps, "period" | "setDate">;

/**
 * Date picker behaviour. The chosen date is built as local midnight, because parsing
 * "yyyy-MM-dd" directly would read it as UTC.
 */
export function useRecordControls({ period, setDate }: UseRecordControlsProps) {
  const dateInputRef = useRef<HTMLInputElement | null>(null);

  const isSingleDay = period === "1D";

  const openDatePicker = () => {
    const el = dateInputRef.current;
    if (!isHTMLInputElement(el)) return;

    if (
      typeof (el as HTMLInputElement & { showPicker?: () => void }).showPicker ===
      "function"
    ) {
      (el as HTMLInputElement & { showPicker: () => void }).showPicker();
    } else {
      el.focus();
      el.click();
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value) return;

    const [year, month, day] = e.target.value.split("-").map(Number);
    const localDate = new Date(year, month - 1, day);
    
    setDate(localDate);
  };

  return {
    dateInputRef,
    isSingleDay,
    openDatePicker,
    handleDateChange,
  };
}