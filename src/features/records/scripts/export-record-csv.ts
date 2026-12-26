import { Capacitor } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { format } from "date-fns";
import { INSULIN_REASON_LABELS, INSULIN_TYPE_LABELS } from "../@constants";
import type { ExportRecordCSVProps } from "./@types";

/** Without it, spreadsheets may read the accents in the wrong encoding. */
const BYTE_ORDER_MARK = "\uFEFF";

const escapeCell = (value: string | number) => {
  // pt-BR spreadsheets read "6.5" as text or as a date: numbers take a decimal comma.
  const text = typeof value === "number" ? String(value).replace(".", ",") : value;
  return /[";\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

// No comma, so the date is a single cell even for a naive reader.
const formatDate = (timestamp: string) => format(new Date(timestamp), "dd/MM/yyyy HH:mm");

function buildCsv({ rawData, insulinData, mealData }: ExportRecordCSVProps) {
  const rows = [
    ["Tipo", "Data/Hora", "Valor", "Detalhes"],
    ...rawData.map((g) => [
      "Glicose",
      formatDate(g.timestamp),
      g.value,
      g.source === "sensor" ? "Sensor" : "Manual",
    ]),
    ...insulinData.map((i) => [
      "Insulina",
      formatDate(i.timestamp),
      i.units,
      `${INSULIN_TYPE_LABELS[i.type]} (${INSULIN_REASON_LABELS[i.reason]})`,
    ]),
    ...mealData.map((m) => ["Refeição", formatDate(m.timestamp), m.carbs, m.description ?? ""]),
  ];

  return BYTE_ORDER_MARK + rows.map((row) => row.map(escapeCell).join(";")).join("\n");
}

function download(fileName: string, csv: string) {
  const link = document.createElement("a");
  // encodeURIComponent, not encodeURI: a bare "#" would cut the file there.
  link.setAttribute("href", `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`);
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/** The native WebView ignores download links: the file is written and handed to another app. */
async function share(fileName: string, csv: string) {
  const { uri } = await Filesystem.writeFile({
    path: fileName,
    data: csv,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
  });

  try {
    await Share.share({ title: fileName, files: [uri] });
  } catch (error) {
    // Closing the share sheet rejects too, and is not a failure.
    if (!(error instanceof Error && /cancell?ed/i.test(error.message))) throw error;
  }
}

/**
 * Writes the records as a `;`-separated CSV for pt-BR spreadsheets: a download on the web,
 * the share sheet on native. Rows are grouped by kind; a meal's value is its carbs in grams.
 * Throws if writing or sharing fails; dismissing the share sheet does not.
 */
export async function exportRecordCSV(records: ExportRecordCSVProps) {
  const csv = buildCsv(records);
  const fileName = `prontuario_${format(new Date(), "yyyy-MM-dd_HH-mm-ss")}.csv`;

  if (Capacitor.isNativePlatform()) await share(fileName, csv);
  else download(fileName, csv);
}
