import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { 
  useHourlyHeatmap, 
  getCellColor, 
  getCellBorder 
} from "./hooks/use-hourly-heatmap"; 
import type { HourlyHeatmapProps } from "./@types";

import "./hourly-heatmap.css";

export const HourlyHeatmap = ({ data, period }: HourlyHeatmapProps) => {
  const { matrix, days, hours } = useHourlyHeatmap(data, period);

  if (days.length === 0) return null;

  return (
    <div className="chart-card heatmap-card">
      <div className="chart-header-row">
        <h3 className="chart-title">Padrões de Horários {period === '1D' ? '' : `(${period})`}</h3>
        
        <div className="heatmap-legend">
          <div className="legend-item">
            <span className="dot low"></span> Hipoglicemia
          </div>
          <div className="legend-item">
            <span className="dot target"></span> Normal
          </div>
          <div className="legend-item">
            <span className="dot high"></span> Hiperglicemia
          </div>
        </div>
      </div>

      <div className="heatmap-container">
        <div className="heatmap-header">
           <div className="heatmap-label-corner"></div>
           {hours.map(h => (
             <div key={h} className="heatmap-col-header">
                {h}h
             </div>
           ))}
        </div>

        {days.map(day => (
          <div key={day} className="heatmap-row">
            <div className="heatmap-row-label">
                {format(new Date(day + "T00:00:00"), "dd/MM", { locale: ptBR })}
            </div>
            {hours.map(hour => {
                const val = matrix[`${day}-${hour}`];
                return (
                    <div 
                        key={`${day}-${hour}`} 
                        className="heatmap-cell"
                        style={{ 
                            backgroundColor: getCellColor(val),
                            border: `1px solid ${getCellBorder(val)}`
                        }}
                        title={val ? `${val} mg/dL em ${format(new Date(day + "T00:00:00"), 'dd/MM')} às ${hour}h` : "Sem dados"}
                    >
                        {val && <span className="cell-value">{val}</span>}
                    </div>
                );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};