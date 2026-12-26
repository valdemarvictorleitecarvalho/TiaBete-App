import type { ClinicalStats } from "@features/records/@types";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { renderCustomizedLabel } from "./components/render-customized-label";

import './tir-chart.css';

export const TirChart = ({ tir }: { tir: NonNullable<ClinicalStats['tir']> }) => {
  const data = [
    { name: "Abaixo", value: tir.veryLow + tir.low, color: "#EF4444" },
    { name: "Meta", value: tir.target, color: "#10B981" },
    { name: "Acima", value: tir.high + tir.veryHigh, color: "#F59E0B" },
  ].filter(d => d.value > 0);

  return (
    <div className="chart-card tir-card">
      <h3 className="chart-title">Leituras no alvo</h3>
      <div style={{ height: 220, width: '100%' }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderCustomizedLabel}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip 
               formatter={(value: number | undefined) => [`${Math.round(value || 0)}%`, 'Porcentagem']}
               contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            />
            <Legend verticalAlign="bottom" height={36} iconType="circle" />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};