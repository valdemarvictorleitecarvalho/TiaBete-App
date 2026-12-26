import { useMemo } from "react";
import { format } from "date-fns";
import type { RecordPeriod } from "@features/records/@types";
import type { GlucoseRecord } from "../@types";

/**
 * Average glucose per local day and hour. `matrix` is keyed `yyyy-MM-dd-H`, null where there
 * is no reading. Only days with readings are listed: the latest 7, 30, or (on "1D") 14.
 */
export function useHourlyHeatmap(data: GlucoseRecord[], period: RecordPeriod) {
  const { matrix, days, hours } = useMemo(() => {
    if (!data || data.length === 0) {
      return { matrix: {}, days: [], hours: [] };
    }

    const hoursArr = Array.from({ length: 24 }, (_, i) => i);

    const groupedValues: Record<string, number[]> = {};
    const uniqueDaysSet = new Set<string>();

    data.forEach((d) => {
      const dateObj = new Date(d.timestamp);
      const dayStr = format(dateObj, "yyyy-MM-dd");
      const hour = dateObj.getHours();

      uniqueDaysSet.add(dayStr);

      const key = `${dayStr}-${hour}`;
      if (!groupedValues[key]) {
        groupedValues[key] = [];
      }
      groupedValues[key].push(d.value);
    });

    const sortedDays = Array.from(uniqueDaysSet).sort((a, b) =>
      a.localeCompare(b)
    );

    let daysLimit = 14;
    if (period === "7D") daysLimit = 7;
    if (period === "30D") daysLimit = 30;

    const displayDays = sortedDays.slice(-daysLimit);

    const finalMatrix: Record<string, number | null> = {};

    displayDays.forEach((day) => {
      hoursArr.forEach((hour) => {
        const key = `${day}-${hour}`;
        const values = groupedValues[key];

        if (values && values.length > 0) {
          const sum = values.reduce((acc, curr) => acc + curr, 0);
          finalMatrix[key] = Math.round(sum / values.length);
        } else {
          finalMatrix[key] = null;
        }
      });
    });

    return { matrix: finalMatrix, days: displayDays, hours: hoursArr };
  }, [data, period]);

  return { matrix, days, hours };
}

/** Cell fill: below 70 mg/dL is low, above 180 is high, null is no data. */
export const getCellColor = (value: number | null) => {
  if (value === null) return "#F3F4F6";
  if (value < 70) return "#FECACA"; 
  if (value > 180) return "#FDE68A"; 
  return "#D1FAE5";
};

/** Cell border, with the same limits as `getCellColor`. */
export const getCellBorder = (value: number | null) => {
  if (value === null) return "transparent";
  if (value < 70) return "#EF4444";
  if (value > 180) return "#F59E0B";
  return "#10B981";
};