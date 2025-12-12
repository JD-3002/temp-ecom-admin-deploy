"use client";

import type { Table } from "@tanstack/react-table";
import { Download, FileSpreadsheet, ChevronDown, Files } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteModal } from "@/components/modal/delete-modal";
import {
  exportTableToCSV,
  exportTableToExcel,
  exportTableToPDF,
} from "@/lib/export";
import { DateRangePicker } from "../../date-range-picker";

interface TableToolbarActionsProps<T> {
  table: Table<T>;
  filename?: string;
  excludeColumns?: (keyof T | "select" | "actions")[];
}

export function TableToolbarActions<T>({
  table,
  filename = "table-data",
  excludeColumns = ["select", "actions"],
}: TableToolbarActionsProps<T>) {
  const handleExportCSV = () => {
    exportTableToCSV(table, {
      filename,
      excludeColumns,
    });
  };

  const handleExportExcel = () => {
    exportTableToExcel(table, {
      filename,
      excludeColumns,
      // Optional: Add custom column widths
      columnWidths: [
        { wch: 20 }, // Width for first column
        { wch: 15 }, // Width for second column
        // Add more as needed
      ],
    });
  };

  const handleExportSelectedCSV = () => {
    exportTableToCSV(table, {
      filename: `${filename}-selected`,
      excludeColumns,
      onlySelected: true,
    });
  };

  const handleExportSelectedExcel = () => {
    exportTableToExcel(table, {
      filename: `${filename}-selected`,
      excludeColumns,
      onlySelected: true,
    });
  };

  const handleExportSelectedPdf = () => {
    exportTableToPDF(table, {
      filename: `${filename}-selected`,
      excludeColumns,
      onlySelected: true,
    });
  };

  const handleExportPdf = () => {
    exportTableToPDF(table, {
      filename,
      excludeColumns,
    });
  };

  const hasSelectedRows = table.getFilteredSelectedRowModel().rows.length > 0;

  return (
    <div className="flex items-center gap-2">
      {hasSelectedRows ? (
        <DeleteModal
          rows={table
            .getFilteredSelectedRowModel()
            .rows.map((row) => row.original)}
          onSuccess={() => table.toggleAllRowsSelected(false)}
        />
      ) : null}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="size-4" aria-hidden="true" />
            Export
            <ChevronDown className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={handleExportCSV}>
            <Download className="mr-2 size-4" />
            Export all as CSV
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleExportExcel}>
            <FileSpreadsheet className="mr-2 size-4" />
            Export all as Excel
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleExportPdf}>
            <Files className="mr-2 size-4" />
            Export all as PDF
          </DropdownMenuItem>
          {hasSelectedRows && (
            <>
              <DropdownMenuItem onClick={handleExportSelectedCSV}>
                <Download className="mr-2 size-4" />
                Export selected as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportSelectedExcel}>
                <FileSpreadsheet className="mr-2 size-4" />
                Export selected as Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportSelectedPdf}>
                <Files className="mr-2 size-4" />
                Export selected as PDF
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {/**
       * Other actions can be added here.
       * For example, import, view, etc.
       */}
    </div>
  );
}
