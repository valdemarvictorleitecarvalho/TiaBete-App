import { useMemo } from "react";
import type { RecordsTableProps, UnifiedRow } from "../@types";

export function useRecordsTable({ glucoseData, insulinData, mealData }: RecordsTableProps) {
  
  const unifiedData = useMemo(() => {
    const combined: UnifiedRow[] = [
      ...glucoseData.map(g => ({ 
        id: `g-${g.id}`, 
        type: "glucose" as const, 
        originalTimestamp: g.timestamp, 
        timestamp: new Date(g.timestamp).getTime(), 
        data: g 
      })),
      ...insulinData.map(i => ({ 
        id: `i-${i.id}`, 
        type: "insulin" as const, 
        originalTimestamp: i.timestamp, 
        timestamp: new Date(i.timestamp).getTime(), 
        data: i 
      })),
      ...mealData.map(m => ({ 
        id: `m-${m.id}`, 
        type: "meal" as const, 
        originalTimestamp: m.timestamp, 
        timestamp: new Date(m.timestamp).getTime(), 
        data: m 
      }))
    ];

    return combined.sort((a, b) => b.timestamp - a.timestamp);
  }, [glucoseData, insulinData, mealData]);

  return { unifiedData };
}