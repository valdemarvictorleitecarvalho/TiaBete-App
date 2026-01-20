import { Header } from "@shared/components/header";
import { BottomNav } from "@shared/components/bottom-nav";
import { useRecordsData } from "./hooks/use-records-data";
import { RecordControls } from "./components/record-controls";
import { ClinicalMetrics } from "./components/clinical-metrics";
import { GlucoseHistoryChart } from "./components/glucose-history-chart";
import { TirChart } from "./components/tir-chart";
import { RecordsTable } from "./components/records-table";
import { HourlyHeatmap } from "./components/hourly-heatmap";
import { MealImpactChart } from "./components/meal-impact-chart";

import "./records-page.css";

export const RecordsPage = () => {
  const { 
    period, setPeriod, 
    specificDate, setSpecificDate,
    stats,
    chartData,
    rawData,
    insulinData,
    mealData,
  } = useRecordsData();

  const isDayView = period === "1D";
  const hasChartData = chartData && chartData.length > 0;
  const hasRawData = rawData && rawData.length > 0;

  return (
    <div className="records-page">
      <Header highlight="Prontuário Digital" />

      <main className="records-content">
        <div className="animate-up" style={{ '--i': 0 } as React.CSSProperties}>
          <RecordControls 
            period={period} setPeriod={setPeriod}
            date={specificDate} setDate={setSpecificDate}
          />
        </div>

        {stats && (
          <div className="animate-up" style={{ '--i': 1 } as React.CSSProperties}>
            <ClinicalMetrics stats={stats} />
          </div>
        )}

        {hasChartData && (
          <div className="chart-wrapper-full animate-up" style={{ '--i': 2 } as React.CSSProperties}>
            <GlucoseHistoryChart data={chartData} period={period} />
          </div>
        )}
        
        {hasRawData && (
          <div className="chart-wrapper-full animate-up" style={{ '--i': 3 } as React.CSSProperties}>
            <HourlyHeatmap data={rawData} period={period} />
          </div>
        )}
        
        {(stats || isDayView) && (
          <div className="secondary-charts-grid animate-up" style={{ '--i': 4 } as React.CSSProperties}>
            {stats && <TirChart tir={stats.tir} />}
            
            {isDayView && (
              <MealImpactChart 
                  glucoseData={rawData} 
                  insulinData={insulinData} 
                  mealData={mealData}       
              />
            )}
          </div>
        )}

        {isDayView && hasRawData && (
          <div className="animate-up" style={{ '--i': 5 } as React.CSSProperties}>
            <RecordsTable 
                glucoseData={rawData} 
                insulinData={insulinData} 
                mealData={mealData} 
            />
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
};