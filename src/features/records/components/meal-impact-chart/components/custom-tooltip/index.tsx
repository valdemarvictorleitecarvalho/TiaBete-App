import { format } from "date-fns";
import { 
  OnigiriIcon, 
  EggIcon, 
  FireIcon, 
  AvocadoIcon, 
  DropIcon 
} from "@phosphor-icons/react";
import type { CustomTooltipProps, MacroItemProps } from "./@types";
import { normalizeDate } from "./utils";

const REASON_LABELS = { meal: "Refeição", correction: "Correção", other: "Outro motivo" };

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
    mealInsulin = 0,
  } = data;

  // A correction dose treats high glucose, not the food, so it stays out of the ratio.
  const ratio = mealInsulin > 0 ? (carbs / mealInsulin).toFixed(1) : null;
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
            <div className="row-label">
              <span className="dot" style={{ background: "#02A0DB" }} />
              <span>Glicose</span>
            </div>
            <strong>{data.glucose} mg/dL</strong>
          </div>
        </div>
      )}

      {hasInsulin && (
        <div className="tooltip-section">
          <div className="tooltip-row insulin">
            <div className="row-label">
              <span className="dot" style={{ background: "#8B5CF6" }} />
              <span>
                Insulina ({REASON_LABELS[data.insulinType ?? "other"]})
              </span>
            </div>
            <strong>{insulin} UI</strong>
          </div>
        </div>
      )}

      {hasFood && (
        <div className="tooltip-section food-details">
          <div className="food-header">
            <span>Macros & Energia</span>
          </div>

          <div className="tooltip-macro-grid">
            <MacroItem value={carbs} label="carbs" Icon={OnigiriIcon} />
            <MacroItem value={protein} label="prot" Icon={EggIcon} />
            <MacroItem value={fat} label="gord" Icon={DropIcon} />
            <MacroItem value={fiber} label="fibras" Icon={AvocadoIcon} />
            <MacroItem value={calories} label="kcal" Icon={FireIcon} noUnit />
          </div>
        </div>
      )}

      {ratio && carbs > 0 && (
        <div className="tooltip-footer">
          <span>Razão I:C Efetiva</span>
          <strong>1 : {ratio}</strong>
        </div>
      )}
    </div>
  );
};

const MacroItem = ({ value, label, Icon, noUnit }: MacroItemProps) => (
  <div className="tooltip-macro-item">
    <span className="t-macro-lbl">{label}</span>
    <div className="t-macro-icon">
      <Icon size={18} weight="regular" />
    </div>
    <span className="t-macro-val">
      {Math.round(value)}
      {!noUnit && <small>g</small>}
    </span>
  </div>
);