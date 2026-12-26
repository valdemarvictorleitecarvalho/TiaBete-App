import { CalendarIcon, CaretDownIcon } from "@phosphor-icons/react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { RecordPeriod } from "@features/records/@types";
import type { RecordControlsProps } from "./@types";
import { useRecordControls } from "./hooks/use-record-controls"; 

import "./record-controls.css";

export const RecordControls = ({ period, setPeriod, date, setDate }: RecordControlsProps) => {  
  const { 
    dateInputRef, 
    isSingleDay, 
    openDatePicker, 
    handleDateChange 
  } = useRecordControls({ period, setDate });

  return (
    <div className="record-controls-container">
      <div className="controls-header">
        <div
          className={`controls-header-indicator ${
            isSingleDay ? "left" : "right"
          }`}
        />

        <button
          className={`mode-btn ${isSingleDay ? "active" : ""}`}
          onClick={() => setPeriod("1D")}
        >
          Dia Específico
        </button>

        <button
          className={`mode-btn ${isSingleDay ? "" : "active"}`}
          onClick={() => setPeriod("7D")}
        >
          Visão Geral
        </button>
      </div>

      <div className="controls-body">
        {isSingleDay ? (
          <div className="date-picker-wrapper">
            <div className="date-display">
              <CalendarIcon size={20} weight="duotone" />
              <span>
                {format(date, "EEEE, d 'de' MMMM", {
                  locale: ptBR,
                })}
              </span>
              <CaretDownIcon size={14} />
            </div>

            <input
              ref={dateInputRef}
              type="date"
              aria-label="Escolher data"
              // A pointer must not focus the field, or the keyboard outline would stay after picking.
              onMouseDown={(e) => e.preventDefault()}
              onClick={openDatePicker}
              className="native-date-input"
              onChange={handleDateChange}
              value={format(date, "yyyy-MM-dd")}
            />
          </div>
        ) : (
          <div className="period-tabs">
            {(["7D", "30D"] as RecordPeriod[]).map((p) => (
              <button
                key={p}
                className={`period-tab ${period === p ? "active" : ""}`}
                onClick={() => setPeriod(p)}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};