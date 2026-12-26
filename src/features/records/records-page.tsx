import { Header } from "@shared/components/header";
import { BottomNav } from "@shared/components/bottom-nav";
import { useRecordsData } from "./hooks/use-records-data";
import { useExportRecords } from "./hooks/use-export-records";
import { useRegisterRecordView } from "./hooks/use-register-record-view";
import { RecordControls } from "./components/record-controls";
import { ClinicalMetrics } from "./components/clinical-metrics";
import { GlucoseHistoryChart } from "./components/glucose-history-chart";
import { TirChart } from "./components/tir-chart";
import { RecordsTable } from "./components/records-table";
import { HourlyHeatmap } from "./components/hourly-heatmap";
import { MealImpactChart } from "./components/meal-impact-chart";
import { HelpButton } from "@shared/components/help-button";
import { useState } from "react";
import { HelpModal } from "@shared/components/help-modal";
import { RECORDS_GUIDE_DATA } from "./@constants";
import { DownloadSimpleIcon } from "@phosphor-icons/react";

import "./records-page.css";

export const RecordsPage = () => {
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  useRegisterRecordView();

  const { 
    status,
    period, setPeriod, 
    specificDate, setSpecificDate,
    stats,
    chartData,
    rawData,
    insulinData,
    mealData,
  } = useRecordsData();

  const { exporting, exportFailed, exportRecords } = useExportRecords();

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

        <div className="top-action-buttons animate-up" style={{ '--i': 1 } as React.CSSProperties}>
          <HelpButton 
            helpLabel="Guia do Prontuário Digital" 
            onClick={() => setIsHelpOpen(true)} 
          />
          
          <button 
            className="export-btn"
            type="button"
            // Without stats there is nothing on screen: still loading, failed or an empty period.
            disabled={!stats || exporting}
            onClick={() => exportRecords({ rawData, insulinData, mealData })}
          >
            <DownloadSimpleIcon size={20} weight="bold" />
            <span>Exportar</span>
          </button>
        </div>

        {exportFailed && (
          <p className="records-status records-status-error" role="alert">
            Não foi possível exportar. Tente novamente.
          </p>
        )}
        {status === "loading" && (
          <p className="records-status" role="status">Carregando seus registros...</p>
        )}
        {status === "error" && (
          <p className="records-status records-status-error" role="alert">
            Não foi possível carregar seus registros. Verifique sua conexão e abra a tela novamente.
          </p>
        )}
        {status === "ready" && !stats && (
          <p className="records-status" role="status">Nenhum registro neste período.</p>
        )}

        {stats && (
          <div className="animate-up" style={{ '--i': 2 } as React.CSSProperties}>
            <ClinicalMetrics stats={stats} />
          </div>
        )}

        {hasChartData && (
          <div className="chart-wrapper-full animate-up" style={{ '--i': 3 } as React.CSSProperties}>
            <GlucoseHistoryChart data={chartData} period={period} />
          </div>
        )}
        
        {hasRawData && (
          <div className="chart-wrapper-full animate-up" style={{ '--i': 4 } as React.CSSProperties}>
            <HourlyHeatmap data={rawData} period={period} />
          </div>
        )}
        
        {(stats?.tir || isDayView) && (
          <div className="secondary-charts-grid animate-up" style={{ '--i': 5 } as React.CSSProperties}>
            {stats?.tir && <TirChart tir={stats.tir} />}
            
            {isDayView && (
              <MealImpactChart 
                  glucoseData={rawData} 
                  insulinData={insulinData} 
                  mealData={mealData}       
              />
            )}
          </div>
        )}

        {isDayView && stats && (
          <div className="animate-up" style={{ '--i': 6 } as React.CSSProperties}>
            <RecordsTable 
                glucoseData={rawData} 
                insulinData={insulinData} 
                mealData={mealData} 
            />
          </div>
        )}
      </main>

      <BottomNav />

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        title="Guia do Prontuário Digital"
        sections={RECORDS_GUIDE_DATA}
      />
    </div>
  );
};