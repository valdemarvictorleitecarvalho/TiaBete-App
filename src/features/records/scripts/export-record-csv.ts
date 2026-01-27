import type { ExportRecordCSVProps } from "./@types";

export const exportRecordCSV  = ({ rawData, insulinData, mealData }: ExportRecordCSVProps) => {
    const rows = [];

    rows.push(["Tipo", "Data/Hora", "Valor", "Detalhes"]);

    rawData?.forEach((g) => {
      rows.push([
        "Glicose",
        new Date(g.timestamp).toLocaleString(),
        g.value,
        g.source === "sensor" ? "Sensor" : "Manual"
      ]);
    });

    insulinData?.forEach((i) => {
      rows.push([
        "Insulina",
        new Date(i.timestamp).toLocaleString(),
        i.units,
        `${i.type} ${i.reason ? `(${i.reason})` : ""}`
      ]);
    });

    mealData?.forEach((m) => {
      rows.push([
        "Refeição",
        new Date(m.timestamp).toLocaleString(),
        m.carbs,
        m.description || `${m.protein ?? 0}g Prot • ${m.fat ?? 0}g Gord`
      ]);
    });

    const csvContent = "data:text/csv;charset=utf-8," 
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `prontuario_${new Date().toISOString()}.csv`);
    document.body.appendChild(link); 
    link.click();
    link.remove();
  };