import { format } from "date-fns";
import type { CustomTooltipProps } from "./@types";
import type { MacroItemProps } from "../../@types";
import { normalizeDate } from "./utils";

export const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (!active || !payload?.length) return null;

  const data = payload[0].payload;

  const hasFood =
    (data.carbs || 0) + (data.protein || 0) + (data.fat || 0) > 0;

  const hasInsulin = (data.insulin || 0) > 0;
  const hasGlucose = data.glucose !== undefined;

  if (!hasFood && !hasInsulin && !hasGlucose) return null;

  const {
    carbs = 0,
    protein = 0,
    fat = 0,
    fiber = 0,
    calories = 0,
    insulin = 0,
  } = data;

  const ratio = insulin > 0 ? (carbs / insulin).toFixed(1) : "-";

  const dateLabel = normalizeDate(label);
  if (!dateLabel) return null;

  return (
    <div className="impact-tooltip">
      <div className="tooltip-header">
        {format(dateLabel, "HH:mm")}
        {hasFood && <span className="meal-tag">Refeição</span>}
      </div>

      {hasGlucose && (
        <div className="tooltip-section">
          <div className="tooltip-row glucose">
            <span className="dot" style={{ background: "#02A0DB" }} />
            <span>Glicose</span>
            <strong>{data.glucose} mg/dL</strong>
          </div>
        </div>
      )}

      {hasInsulin && (
        <div className="tooltip-section">
          <div className="tooltip-row insulin">
            <span className="dot" style={{ background: "#8B5CF6" }} />
            <span>
              Insulina (
              {data.insulinType === "correction" ? "Correção" : "Bolus"})
            </span>
            <strong>{insulin} UI</strong>
          </div>
        </div>
      )}

      {hasFood && (
        <div className="tooltip-section food-details">
          <div className="food-header">
            <span>Macros & Energia</span>
            {calories > 0 && (
              <span className="cals-badge">{calories} kcal</span>
            )}
          </div>

          <div className="macro-grid">
            <MacroItem value={carbs} label="Carbs" className="carb" />
            <MacroItem value={protein} label="Proteina" className="protein" />
            <MacroItem value={fat} label="Lipidios" className="fat" />
            <MacroItem value={fiber} label="Fibras" className="fiber" />
            <MacroItem value={calories} label="Kcal" className="cal" />
          </div>
        </div>
      )}

      {hasInsulin && carbs > 0 && (
        <div className="tooltip-footer">
          <span>Razão I:C Efetiva</span>
          <strong>1 : {ratio}</strong>
        </div>
      )}
    </div>
  );
};

const MacroItem = ({ value, label, className }: MacroItemProps) => (
  <div className="macro-item">
    <span className={`macro-val ${className}`}>
      {value}
      {label === "Kcal" ? "" : "g"}
    </span>
    <span className="macro-lbl">{label}</span>
  </div>
);
