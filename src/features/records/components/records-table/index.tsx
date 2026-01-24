import { useState } from "react";
import { format } from "date-fns";
import { 
  DropIcon, 
  SyringeIcon, 
  ForkKnifeIcon, 
  CaretDownIcon,
  OnigiriIcon, 
  EggIcon, 
  FireIcon, 
  AvocadoIcon 
} from "@phosphor-icons/react";
import type { GlucoseEntry, InsulinEntry, MealEntry, MealFoodItem } from "@features/records/@types";
import type { RecordsTableProps, UnifiedRow } from "./@types";
import { useRecordsTable } from "./hooks/use-records-table"; 

import "./records-table.css";

export const RecordsTable = (props: RecordsTableProps) => {
  const { unifiedData } = useRecordsTable(props);
  const [isOpen, setIsOpen] = useState(false);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  const toggleRow = (rowId: string, type: string) => {
    if (type !== 'meal') return;
    setExpandedRowId(prev => prev === rowId ? null : rowId);
  };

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
      
      const typeMap: Record<string, string> = {
        basal: "Basal",
        rapid: "Rápida",
        mixed: "Mista"
      };

      const reasonMap: Record<string, string> = {
        meal: "(Refeição)",
        correction: "(Correção)",
        other: "(Outro)"
      };

      const typeLabel = typeMap[d.type] || d.type; 
      const reasonLabel = reasonMap[d.reason] || "";

      return <span className="detail-text fw-bold">{typeLabel} {reasonLabel}</span>;
    }

    if (row.type === "meal") {
      const d = row.data as MealEntry;
      return (
        <div className="meal-details-cell">
            <span className={`detail-text ${d.description ? 'fw-bold' : ''}`}>
                {d.description || 'Refeição Registrada'}
            </span>
            <CaretDownIcon 
                size={14} 
                className={`row-chevron ${expandedRowId === row.id ? 'open' : ''}`}
            />
        </div>
      );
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
        <h3 className="chart-title">Timeline de Registros</h3>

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
                <th style={{width: '90px'}}>Valor</th>
                <th>Detalhes</th>
              </tr>
            </thead>
            <tbody>
              {unifiedData.map((row) => {
                const isExpanded = expandedRowId === row.id;
                const isClickable = row.type === 'meal';
                const mealData = row.type === 'meal' ? (row.data as MealEntry) : null;

                return (
                  <>
                    <tr 
                        key={row.id} 
                        className={`row-${row.type} ${isClickable ? 'clickable-row' : ''} ${isExpanded ? 'expanded' : ''}`}
                        onClick={() => toggleRow(row.id, row.type)}
                    >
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
                    
                    {isExpanded && mealData && (
                        <tr className="details-row">
                            <td colSpan={4} className="details-cell-wrapper">
                                <div className="meal-expanded-content">
                                    {mealData.foods && mealData.foods.length > 0 && (
                                      <div className="meal-items-list">
                                        <h6>Alimentos Consumidos</h6>
                                        <ul>
                                          {mealData.foods.map((food: MealFoodItem, idx: number) => (
                                            <li key={idx}>
                                              <span className="food-name">{food.food_name}</span>
                                              <span className="food-qty">
                                                {food.portion_label 
                                                  ? `${food.portion_label} (${food.grams}g)` 
                                                  : `${food.grams}g`}
                                              </span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}

                                    <div className="macro-grid-records">
                                        <div className="macro-item-records">
                                            <span>carbs</span>
                                            <div className="macro-icon-records"><OnigiriIcon size={20} /></div>
                                            <strong>{Math.round(mealData.carbs)}g</strong>
                                        </div>
                                        <div className="macro-item-records">
                                            <span>proteínas</span>
                                            <div className="macro-icon-records"><EggIcon size={20} /></div>
                                            <strong>{Math.round(mealData.protein || 0)}g</strong>
                                        </div>
                                        <div className="macro-item-records">
                                            <span>lipídios</span>
                                            <div className="macro-icon-records"><DropIcon size={20} /></div>
                                            <strong>{Math.round(mealData.fat || 0)}g</strong>
                                        </div>
                                        <div className="macro-item-records">
                                            <span>fibras</span>
                                            <div className="macro-icon-records"><AvocadoIcon size={20} /></div>
                                            <strong>{Math.round(mealData.fiber || 0)}g</strong>
                                        </div>
                                        <div className="macro-item-records">
                                            <span>kcal</span>
                                            <div className="macro-icon-records"><FireIcon size={20} /></div>
                                            <strong>{Math.round(mealData.calories || 0)}</strong>
                                        </div>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    )}
                  </>
                );
              })}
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