import {
  ComposedChart, Area, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine, Cell
} from "recharts";
import { format } from "date-fns";
import type { MealImpactChartProps } from "./@types";
import { useMealImpactData } from "./hooks/use-meal-impact-data";
import { CustomTooltip } from "./components/custom-tooltip";

import "./meal-impact-chart.css";

export const MealImpactChart = (props: MealImpactChartProps) => {
  const chartData = useMealImpactData(props);

  if (chartData.length === 0) return null;

  return (
    <div className="chart-card impact-chart">
      <div className="chart-header-row">
        <h3 className="chart-title">Interação Alimentar</h3>
        <span className="chart-subtitle">Insulina (UI) vs. Carboidratos (g)</span>
      </div>

      <div style={{ height: 320, width: '100%' }}>
        <ResponsiveContainer>
          <ComposedChart 
            data={chartData} 
            margin={{ top: 40, right: -20, bottom: 0, left: -20 }}
          >
            <defs>
              <linearGradient id="glucoseGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#E5E7EB" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#E5E7EB" stopOpacity={0}/>
              </linearGradient>
            </defs>
            
            <CartesianGrid stroke="#F3F4F6" vertical={false} />
            
            <XAxis 
                dataKey="timestamp" 
                tickFormatter={(ts) => format(ts, "HH:mm")} 
                tick={{fontSize: 10, fill: '#9CA3AF', dy: 13 }}
                interval="preserveStartEnd"
                minTickGap={50}
                axisLine={false}
                tickLine={false}
            />

            <YAxis 
                yAxisId="gluco" 
                orientation="right"
                tick={{fontSize: 10, fill: '#9CA3AF'}}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => `${value} mg/dL`}
            />

            <YAxis 
              yAxisId="qty" 
              orientation="left" 
              tick={{fontSize: 10, fill: '#6B7280'}}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `${value} g`}
            />

            <Tooltip content={<CustomTooltip />} cursor={{fill: 'transparent'}} />
            
            <Legend 
              verticalAlign="top" 
              iconType="circle" 
              height={36} 
              wrapperStyle={{ top: 0, left: 0, width: '100%' }} 
            />

            <Area 
                yAxisId="gluco"
                type="monotone" 
                dataKey="glucose" 
                stroke="#D1D5DB" 
                strokeWidth={2}
                fill="url(#glucoseGradient)"
                name="Curva Glicêmica"
                activeDot={false}
            />

            <Bar 
                yAxisId="qty" 
                dataKey="carbs" 
                name="Carboidratos (g)" 
                fill="#F59E0B" 
                barSize={14} 
                radius={[4, 4, 0, 0]}
            />

            <Bar 
                yAxisId="qty" 
                dataKey="insulin" 
                name="Insulina (UI)" 
                barSize={10} 
                radius={[4, 4, 4, 4]}
                fill="#8B5CF6"
            >
               {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.insulinType === 'correction' ? '#EC4899' : '#8B5CF6'} 
                  />
               ))}
            </Bar>

            <ReferenceLine yAxisId="gluco" y={180} stroke="#10B981" strokeDasharray="3 3" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};