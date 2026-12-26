import { useState } from "react";
import { exportRecordCSV } from "../scripts/export-record-csv";
import type { ExportRecordCSVProps } from "../scripts/@types";

/** CSV export with its progress and failure flags. Errors are logged, not rethrown. */
export const useExportRecords = () => {
  const [exporting, setExporting] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);

  const exportRecords = async (records: ExportRecordCSVProps) => {
    setExporting(true);
    setExportFailed(false);
    try {
      await exportRecordCSV(records);
    } catch (error) {
      console.error(error);
      setExportFailed(true);
    } finally {
      setExporting(false);
    }
  };

  return { exporting, exportFailed, exportRecords };
};
