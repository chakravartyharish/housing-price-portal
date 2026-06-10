import { jsPDF } from "jspdf";
import type { MarketProperty } from "./types";

const COLUMNS: { key: keyof MarketProperty | "pricePerSqft"; label: string }[] = [
  { key: "id", label: "ID" },
  { key: "squareFootage", label: "Sq Ft" },
  { key: "bedrooms", label: "Beds" },
  { key: "bathrooms", label: "Baths" },
  { key: "yearBuilt", label: "Year" },
  { key: "lotSize", label: "Lot" },
  { key: "distanceToCityCenter", label: "Dist" },
  { key: "schoolRating", label: "School" },
  { key: "price", label: "Price" },
  { key: "pricePerSqft", label: "$/SqFt" },
];

function cellValue(p: MarketProperty, key: (typeof COLUMNS)[number]["key"]): string {
  if (key === "pricePerSqft") {
    return (p.squareFootage > 0 ? p.price / p.squareFootage : 0).toFixed(2);
  }
  return String(p[key]);
}

/** Triggers a browser download for arbitrary text content. */
function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Exports the given rows as a CSV file (generated entirely client-side). */
export function exportPropertiesCsv(rows: MarketProperty[], filename = "market-properties.csv") {
  const header = COLUMNS.map((c) => c.label).join(",");
  const lines = rows.map((p) => COLUMNS.map((c) => cellValue(p, c.key)).join(","));
  download(filename, [header, ...lines].join("\n"), "text/csv");
}

/** Exports the given rows as a simple paginated PDF table via jsPDF. */
export function exportPropertiesPdf(rows: MarketProperty[], filename = "market-properties.pdf") {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const marginX = 32;
  let y = 48;

  doc.setFontSize(16);
  doc.text("Property Market Analysis", marginX, y);
  doc.setFontSize(10);
  doc.setTextColor(120);
  y += 18;
  doc.text(`${rows.length} properties · generated ${new Date().toLocaleString()}`, marginX, y);
  doc.setTextColor(0);
  y += 24;

  const pageWidth = doc.internal.pageSize.getWidth();
  const usable = pageWidth - marginX * 2;
  const colWidth = usable / COLUMNS.length;

  const drawHeader = () => {
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    COLUMNS.forEach((c, i) => doc.text(c.label, marginX + i * colWidth, y));
    doc.setFont("helvetica", "normal");
    y += 6;
    doc.setDrawColor(200);
    doc.line(marginX, y, marginX + usable, y);
    y += 12;
  };

  drawHeader();

  rows.forEach((p) => {
    if (y > doc.internal.pageSize.getHeight() - 32) {
      doc.addPage();
      y = 48;
      drawHeader();
    }
    COLUMNS.forEach((c, i) => {
      doc.text(cellValue(p, c.key), marginX + i * colWidth, y);
    });
    y += 14;
  });

  doc.save(filename);
}
