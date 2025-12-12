// lib/export.ts
import * as XLSX from "xlsx";
import type { Table } from "@tanstack/react-table";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Types
export type ExportableData = Record<
  string,
  string | number | boolean | null | undefined
>;

// Utility function to download files
function downloadFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Excel export function
export function exportToExcel<T extends ExportableData>(
  data: T[],
  filename: string,
  columnMapping?: Record<string, string>, // Optional mapping of data keys to display names
  columnWidths?: Array<{ wch: number }>,
  headers?: string[], // Add headers parameter to specify which columns to export
): boolean {
  if (data.length === 0) {
    console.error("No data to export");
    return false;
  }

  try {
    // If no column mapping is provided, create one from the data keys
    const mapping =
      columnMapping ||
      Object.keys(data[0] || {}).reduce(
        (acc, key) => {
          acc[key] =
            key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, " ");
          return acc;
        },
        {} as Record<string, string>,
      );

    // Map data to worksheet format, only including mapped columns
    const worksheetData = data.map((item) => {
      const row: Record<string, string | number | boolean | null | undefined> =
        {};
      // If headers are provided, only include those columns
      const columnsToExport = headers || Object.keys(mapping);
      for (const key of columnsToExport) {
        if (key in item) {
          row[mapping[key]] = item[key];
        }
      }
      return row;
    });

    // Create a worksheet
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);

    // Set column widths if provided
    if (columnWidths) {
      worksheet["!cols"] = columnWidths;
    }

    // Create a workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    // Create blob and download
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    downloadFile(blob, `${filename}.xlsx`);
    return true;
  } catch (error) {
    console.error("Error creating Excel file:", error);
    return false;
  }
}

// Enhanced table export function with Excel support
export function exportTableToExcel<TData>(
  table: Table<TData>,
  opts: {
    filename?: string;
    excludeColumns?: (keyof TData | "select" | "actions")[];
    onlySelected?: boolean;
    columnMapping?: Record<string, string>;
    columnWidths?: Array<{ wch: number }>;
  } = {},
): boolean {
  const {
    filename = "table",
    excludeColumns = [],
    onlySelected = false,
    columnMapping,
    columnWidths,
  } = opts;

  // Get the rows to export
  const rows = onlySelected
    ? table.getFilteredSelectedRowModel().rows
    : table.getRowModel().rows;

  if (rows.length === 0) {
    console.error("No data to export");
    return false;
  }

  // Get headers (column names) excluding specified columns and q
  const headers = table
    .getAllLeafColumns()
    .map((column) => column.id)
    .filter((id) => id !== "q" && !excludeColumns.includes(id as any));

  // Convert table data to exportable format
  const exportData = rows.map((row) => {
    const rowData: ExportableData = {};
    headers.forEach((header) => {
      const cellValue = row.getValue(header) as
        | string
        | number
        | boolean
        | null
        | undefined;
      rowData[header] = cellValue;
    });
    return rowData;
  });

  // Create column mapping if not provided
  const mapping =
    columnMapping ||
    headers.reduce(
      (acc, header) => {
        acc[header] =
          header.charAt(0).toUpperCase() + header.slice(1).replace(/_/g, " ");
        return acc;
      },
      {} as Record<string, string>,
    );

  return exportToExcel(exportData, filename, mapping, columnWidths, headers);
}

// Existing CSV export function (keeping for backward compatibility)
export function exportTableToCSV<TData>(
  table: Table<TData>,
  opts: {
    filename?: string;
    excludeColumns?: (keyof TData | "select" | "actions")[];
    onlySelected?: boolean;
  } = {},
): void {
  const {
    filename = "table",
    excludeColumns = [],
    onlySelected = false,
  } = opts;

  // Retrieve headers (column names)
  const headers = table
    .getAllLeafColumns()
    .map((column) => column.id)
    .filter((id) => id !== "q" && !excludeColumns.includes(id as any));

  // Build CSV content
  const csvContent = [
    headers.join(","),
    ...(onlySelected
      ? table.getFilteredSelectedRowModel().rows
      : table.getRowModel().rows
    ).map((row) =>
      headers
        .map((header) => {
          const cellValue = row.getValue(header);
          // Handle values that might contain commas or newlines
          return typeof cellValue === "string"
            ? `"${cellValue.replace(/"/g, '""')}"`
            : cellValue;
        })
        .join(","),
    ),
  ].join("\n");

  // Create a Blob with CSV content
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });

  // Create a link and trigger the download
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportTableToPDF<TData>(
  table: Table<TData>,
  opts: {
    filename?: string;
    excludeColumns?: (keyof TData | "select" | "actions")[];
    onlySelected?: boolean;
    columnMapping?: Record<string, string>;
  } = {},
): void {
  const {
    filename = "table",
    excludeColumns = [],
    onlySelected = false,
    columnMapping,
  } = opts;

  // Retrieve headers (column names), excluding 'q' and specified columns
  const headers = table
    .getAllLeafColumns()
    .map((column) => column.id)
    .filter((id) => id !== "q" && !excludeColumns.includes(id as any));

  // Get display names for headers
  const displayHeaders = [
    "S.No.",
    ...headers.map(
      (header) =>
        (columnMapping && columnMapping[header]) ||
        header.charAt(0).toUpperCase() + header.slice(1).replace(/_/g, " "),
    ),
  ];

  // Get table rows
  const rows = (
    onlySelected
      ? table.getFilteredSelectedRowModel().rows
      : table.getRowModel().rows
  ).map((row, idx) => [
    String(idx + 1),
    ...headers.map((header) => String(row.getValue(header) ?? "")),
  ]);

  // Create PDF
  const doc = new jsPDF();
  autoTable(doc, {
    head: [displayHeaders],
    body: rows,
    startY: 20,
    styles: { fontSize: 10 },
    headStyles: { fillColor: [0, 0, 255], textColor: 255 },
    alternateRowStyles: { fillColor: [240, 240, 240] },
    margin: { left: 10, right: 10 },
    tableLineColor: [44, 62, 80],
    tableLineWidth: 0.1,
    didDrawPage: (data) => {
      doc.setFontSize(14);
      doc.text(
        filename.replace(/[-_]/g, " ").toUpperCase() + " Export",
        10,
        10,
      );
    },
  });
  doc.save(`${filename}.pdf`);
}
