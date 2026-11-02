// src/lib/export-utils.ts
import { toast } from "sonner";
/**
 * Universal Client-Side Export Engine for ALM Agency Admin Portal
 * Provides robust RFC-4180 compliant CSV export and executive-styled printable PDF generation.
 */

/**
 * Escapes a cell value for CSV (RFC-4180 standard)
 */
function escapeCSVValue(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exports data to a CSV file and triggers an automatic browser download.
 * Prepends UTF-8 BOM (\uFEFF) to guarantee correct rendering of currency symbols (₱) and accents in Excel.
 *
 * Supports two signatures:
 * 1. exportToCSV(dataArray: Record<string, any>[], filename?: string)
 * 2. exportToCSV(filename: string, headers: string[], rows: (string | number | boolean | null | undefined)[][])
 */
export function exportToCSV(
  data: Record<string, any>[],
  filename?: string
): void;
export function exportToCSV(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
): void;
export function exportToCSV(
  arg1: string | Record<string, any>[],
  arg2?: string[] | string,
  arg3?: (string | number | boolean | null | undefined)[][]
): void {
  try {
    let filename = "export.csv";
    let headers: string[] = [];
    let rows: (string | number | boolean | null | undefined)[][] = [];

    if (Array.isArray(arg1)) {
      // Called as: exportToCSV(dataArray, filename)
      filename = typeof arg2 === "string" ? arg2 : "export.csv";
      if (arg1.length > 0) {
        headers = Object.keys(arg1[0]);
        rows = arg1.map((item) => headers.map((key) => item[key]));
      }
    } else {
      // Called as: exportToCSV(filename, headers, rows)
      filename = arg1 || "export.csv";
      headers = Array.isArray(arg2) ? arg2 : [];
      rows = Array.isArray(arg3) ? arg3 : [];
    }

    const csvContent = [
      headers.map(escapeCSVValue).join(","),
      ...rows.map((row) => row.map(escapeCSVValue).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Export to CSV failed:", err);
  }
}

export interface ExportPDFOptions {
  title: string;
  subtitle?: string;
  metadata?: { label: string; value: string }[];
  summaryCards?: { label: string; value: string }[];
  headers?: string[];
  rows?: (string | number | boolean | null | undefined)[][];
  columns?: { header: string; key: string }[];
  data?: Record<string, any>[];
}

/**
 * Generates an executive-styled printable document and invokes the browser print / Save-as-PDF dialog.
 */
export function exportToPDF({
  title,
  subtitle,
  metadata,
  summaryCards,
  headers,
  rows,
  columns,
  data,
}: ExportPDFOptions): void {
  try {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Please allow popups to export PDF.");
      return;
    }

    // Resolve headers and rows
    const resolvedHeaders: string[] =
      headers || (columns ? columns.map((c) => c.header) : []);

    const resolvedRows: (string | number | boolean | null | undefined)[][] =
      rows ||
      (columns && data
        ? data.map((item) => columns.map((c) => item[c.key]))
        : []);

    const todayStr = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const metadataHtml = metadata && metadata.length > 0
      ? `
        <div style="display: flex; flex-wrap: wrap; gap: 16px; margin-bottom: 20px; padding: 12px 16px; background: #f8fafc; border-radius: 10px; border: 1px solid #e2e8f0;">
          ${metadata
            .map(
              (m) => `
            <div style="display: flex; gap: 6px; font-size: 11px;">
              <span style="font-weight: 700; color: #64748b; text-transform: uppercase;">${m.label}:</span>
              <span style="font-weight: 800; color: #0f172a;">${m.value}</span>
            </div>
          `
            )
            .join("")}
        </div>
      `
      : "";

    const cardsHtml = summaryCards && summaryCards.length > 0
      ? `
        <div style="display: grid; grid-template-columns: repeat(${Math.min(summaryCards.length, 4)}, 1fr); gap: 12px; margin-bottom: 24px;">
          ${summaryCards
            .map(
              (c) => `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 18px;">
              <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b;">${c.label}</div>
              <div style="font-size: 18px; font-weight: 900; color: #0f172a; margin-top: 4px;">${c.value}</div>
            </div>
          `
            )
            .join("")}
        </div>
      `
      : "";

    const tableRowsHtml = resolvedRows
      .map(
        (row, idx) => `
        <tr style="background-color: ${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
          ${row
            .map(
              (cell) => `
            <td style="padding: 10px 14px; font-size: 12px; color: #1e293b; border-bottom: 1px solid #e2e8f0;">${
              cell !== null && cell !== undefined ? String(cell) : "-"
            }</td>
          `
            )
            .join("")}
        </tr>
      `
      )
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title} - ALM Agency</title>
          <style>
            @media print {
              @page { margin: 16mm 14mm; size: landscape; }
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
              color: #0f172a;
              margin: 0;
              padding: 24px;
              background: #fff;
            }
            .header-bar {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 2px solid #0f172a;
              padding-bottom: 16px;
              margin-bottom: 20px;
            }
            .brand-title {
              font-size: 20px;
              font-weight: 900;
              letter-spacing: 0.15em;
              text-transform: uppercase;
              color: #0f172a;
              margin: 0;
            }
            .brand-sub {
              font-size: 10px;
              font-weight: 700;
              color: #2563eb;
              letter-spacing: 0.2em;
              text-transform: uppercase;
              margin-top: 2px;
            }
            .report-title {
              font-size: 22px;
              font-weight: 900;
              color: #0f172a;
              margin: 0 0 4px 0;
            }
            .report-subtitle {
              font-size: 12px;
              color: #64748b;
              margin: 0;
            }
            .meta-date {
              font-size: 11px;
              color: #64748b;
              text-align: right;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
            }
            th {
              background-color: #0f172a;
              color: #ffffff;
              font-size: 10px;
              font-weight: 800;
              text-transform: uppercase;
              letter-spacing: 0.1em;
              padding: 10px 14px;
              text-align: left;
            }
            .footer-note {
              margin-top: 24px;
              padding-top: 12px;
              border-top: 1px solid #e2e8f0;
              font-size: 10px;
              color: #94a3b8;
              display: flex;
              justify-content: space-between;
            }
          </style>
        </head>
        <body>
          <div class="header-bar">
            <div>
              <div class="brand-title">ALM Agency</div>
              <div class="brand-sub">Executive Operations & Financials</div>
            </div>
            <div class="meta-date">
              Generated: <strong>${todayStr}</strong><br />
              Status: <strong>Confidential / Internal Use</strong>
            </div>
          </div>

          <div style="margin-bottom: 20px;">
            <h1 class="report-title">${title}</h1>
            ${subtitle ? `<p class="report-subtitle">${subtitle}</p>` : ""}
          </div>

          ${metadataHtml}
          ${cardsHtml}

          <table>
            <thead>
              <tr>
                ${resolvedHeaders.map((h) => `<th>${h}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${tableRowsHtml}
            </tbody>
          </table>

          <div class="footer-note">
            <span>ALM Events & Talents Management Portal</span>
            <span>Total Records: ${resolvedRows.length}</span>
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 400);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  } catch (err) {
    console.error("Export to PDF failed:", err);
  }
}
