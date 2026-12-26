import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { format, isToday } from "date-fns";
import type { GlucoseHistoryChartProps } from "./@types";

import "./glucose-history-chart.css";

export const GlucoseHistoryChart = ({ data, period }: GlucoseHistoryChartProps) => {
  if (!data || data.length === 0) return null;

  const isDaily = period === "1D";
  const dateFormat = isDaily ? "HH:mm" : "dd/MM";

  // Named after the day of the readings on screen, which may not be today.
  const dayLabel = isToday(data[0].timestamp) ? "Hoje" : format(data[0].timestamp, "dd/MM");

  return (
    <div className="chart-container">
      <h3 className="chart-title">
        {isDaily ? `Visão Geral (${dayLabel})` : "Tendência do Período"}
      </h3>
      
      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="colorGlucose" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#02A0DB" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#02A0DB" stopOpacity={0} />
              </linearGradient>
            </defs>
            
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            
            <XAxis 
              dataKey="timestamp" 
              tick={{ fontSize: 10, fill: "#9CA3AF", dy: 13 }} 
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              tickFormatter={(ts) => format(ts, dateFormat)}
              minTickGap={30}
            />
            
            <YAxis 
              tick={{ fontSize: 10, fill: "#9CA3AF" }} 
              tickLine={false}       
              axisLine={{ stroke: "#9CA3AF" }} 
              domain={[40, 300]} 
              tickFormatter={(value) => `${value} mg/dL`}
            />
            
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              cursor={{ stroke: '#02A0DB', strokeWidth: 1, strokeDasharray: '4 4' }}
              labelFormatter={(ts) => format(ts, isDaily ? "dd/MM HH:mm" : "dd/MM/yyyy")}
              formatter={(value: number | undefined) => value === undefined ? ["--", "Glicose"] : [`${value} mg/dL`, "Glicose"]}
            />
            
            <ReferenceLine 
              y={180} 
              stroke="#EF4444" 
              strokeDasharray="3 3" 
              label={{ position: 'top', value: 'Max', fontSize: 10, fill: '#EF4444' }} 
            />
            <ReferenceLine 
              y={70} 
              stroke="#EF4444" 
              strokeDasharray="3 3" 
              label={{ position: 'bottom', value: 'Min', fontSize: 10, fill: '#EF4444' }} 
            />
            
            <Area
              type="monotone"
              dataKey="glucose" 
              stroke="#02A0DB"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorGlucose)"
              animationDuration={1000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};