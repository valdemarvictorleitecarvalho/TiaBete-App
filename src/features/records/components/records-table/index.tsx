import { useState } from "react";
import { format } from "date-fns";
import { DropIcon, SyringeIcon, ForkKnifeIcon, CaretDownIcon } from "@phosphor-icons/react";
import type { GlucoseEntry, InsulinEntry, MealEntry } from "@features/records/@types";
import type { RecordsTableProps, UnifiedRow } from "./@types";
import { useRecordsTable } from "./hooks/use-records-table"; 

import "./records-table.css";

export const RecordsTable = (props: RecordsTableProps) => {
  const { unifiedData } = useRecordsTable(props);
   const [isOpen, setIsOpen] = useState(false);

  const getIcon = (type: string) => {
    switch (type) {
      case "glucose": return <DropIcon size={18} weight="fill" className="icon-glucose" />;
      case "insulin": return <SyringeIcon size={18} weight="fill" className="icon-insulin" />;
      case "meal": return <ForkKnifeIcon size={18} weight="fill" className="icon-meal" />;
      default: return null;
    }
  };

  const renderValue = (row: UnifiedRow) => {
    if (row.type === "glucose") {
      const val = (row.data as GlucoseEntry).value;
      const status = val > 180 ? 'high' : val < 70 ? 'low' : 'normal';
      return <span className={`table-badge glucose ${status}`}>{val} <small>mg/dL</small></span>;
    }
    
    if (row.type === "insulin") {
      const val = (row.data as InsulinEntry).units;
      return <span className="table-badge insulin">{val} <small>UI</small></span>;
    }

    if (row.type === "meal") {
      const val = (row.data as MealEntry).carbs;
      return <span className="table-badge meal">{val} <small>g</small></span>;
    }
  };

  const renderDetails = (row: UnifiedRow) => {
    if (row.type === "glucose") {
      const d = row.data as GlucoseEntry;
      return <span className="detail-text">{d.source === 'sensor' ? 'Sensor Libre' : 'Glicemia Manual'}</span>;
    }

    if (row.type === "insulin") {
      const d = row.data as InsulinEntry;
      const typeLabel = d.type === 'bolus' ? 'Rápida' : 'Basal';
      const reasonLabel = d.reason === 'correction' ? '(Correção)' : d.reason === 'meal' ? '(Refeição)' : '';
      return <span className="detail-text">{typeLabel} {reasonLabel}</span>;
    }

    if (row.type === "meal") {
      const d = row.data as MealEntry;
      if (d.description) return <span className="detail-text fw-bold">{d.description}</span>;
      
      const parts = [];
      if (d.protein) parts.push(`${d.protein}g Prot`);
      if (d.fat) parts.push(`${d.fat}g Gord`);
      return <span className="detail-text">{parts.join(' • ') || 'Refeição'}</span>;
    }
  };

  return (
    <div className="records-table-container">
      <div 
        className="records-table-header"
        onClick={() => setIsOpen((prev) => !prev)}
        role="button"
        aria-expanded={isOpen}
      >
        <h3>Timeline de Registros</h3>

        <CaretDownIcon
          size={20}
          className={`chevron ${isOpen ? "open" : ""}`}
        />
      </div>

      {isOpen && (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th style={{width: '90px'}}>Hora</th>
                <th style={{width: '40px'}}>Tipo</th>
                <th>Valor</th>
                <th>Detalhes</th>
              </tr>
            </thead>
            <tbody>
              {unifiedData.map((row) => (
                <tr key={row.id} className={`row-${row.type}`}>
                  <td className="time-cell">
                    {format(new Date(row.originalTimestamp), "dd/MM HH:mm")}
                  </td>
                  <td className="icon-cell">
                    <div className={`icon-wrapper ${row.type}`}>
                      {getIcon(row.type)}
                    </div>
                  </td>
                  <td>
                    {renderValue(row)}
                  </td>
                  <td>
                    {renderDetails(row)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {unifiedData.length === 0 && (
            <div className="empty-state">Sem registros neste período.</div>
          )}
        </div>
      )}
    </div>
  );
};