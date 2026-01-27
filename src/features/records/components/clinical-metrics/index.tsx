
import type { ClinicalStats } from "@features/records/@types";

import "./clinical-metrics.css";

export const ClinicalMetrics = ({ stats }: { stats: ClinicalStats }) => {
  return (
    <div className="metrics-grid">
      <div className="metric-card">
        <span className="label">Glicose Média</span>
        <div className="value-row">
          <strong>{stats.averageGlucose}</strong>
          <small>mg/dL</small>
        </div>
      </div>
      
      <div className="metric-card">
        <span className="label">GMI (A1c)</span>
        <div className="value-row">
          <strong>{stats.gmi}%</strong>
        </div>
      </div>

      <div className="metric-card">
        <span className="label">Variabilidade (CV)</span>
        <div className="value-row">
          <strong style={{ color: stats.cv < 36 ? '#10B981' : '#F59E0B' }}>
            {stats.cv}%
          </strong>
        </div>
      </div>

      <div className="metric-card">
        <span className="label">Insulina Total</span>
        <div className="value-row">
          <strong>{stats.totalInsulinAvg}</strong>
          <small>UI/dia</small>
        </div>
      </div>
    </div>
  );
};