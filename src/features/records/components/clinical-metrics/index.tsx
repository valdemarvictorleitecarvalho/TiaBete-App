
import type { ClinicalStats } from "@features/records/@types";

import "./clinical-metrics.css";

/** Coefficient of variation up to which glucose counts as stable (doi 10.2337/dci19-0028). */
const MAX_STABLE_CV = 36;

export const ClinicalMetrics = ({ stats }: { stats: ClinicalStats }) => {
  return (
    <div className="metrics-grid">
      <div className="metric-card">
        <span className="label">Glicose Média</span>
        <div className="value-row">
          <strong>{stats.averageGlucose ?? "--"}</strong>
          <small>mg/dL</small>
        </div>
      </div>
      
      <div className="metric-card">
        <span className="label">Variabilidade (CV)</span>
        <div className="value-row">
          {stats.cv === null ? (
            <strong>--</strong>
          ) : (
            <strong style={{ color: stats.cv <= MAX_STABLE_CV ? '#10B981' : '#F59E0B' }}>
              {Math.round(stats.cv)}%
            </strong>
          )}
        </div>
      </div>

      <div className="metric-card">
        <span className="label">Insulina Total</span>
        <div className="value-row">
          <strong>{stats.totalInsulinAvg ?? "--"}</strong>
          <small>UI/dia</small>
        </div>
        <small>média dos dias com registro</small>
      </div>
    </div>
  );
};