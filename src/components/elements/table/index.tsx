"use client";

import * as React from "react";
import { Column } from "@tanstack/react-table";

import {
  DataTable,
  DataTableAdvancedToolbar,
  DataTableToolbar,
} from "@/components/data-table";
import { DeleteModal } from "@/components/modal/delete-modal";
import { useDataTable } from "@/hooks/use-data-table";
import { getColumns, TableColumnProps } from "./components/table-columns";
import { useFeatureFlags } from "./components/feature-flags-provider";
import {
  DataTableAdvancedFilterField,
  DataTableFilterField,
  DataTableRowAction,
  ExtendedColumnSort,
} from "@/types";
import { TableToolbarActions } from "./components/table-toolbar-actions";
import {
  TableFloatingBar,
  TableFloatingBarProps,
} from "./components/table-floating-bar";
import { DateRangePicker } from "../date-range-picker";

interface TableProps<TData extends { id: string }> {
  data: TData[];
  columns: Column<TData>[];
  sorting?: ExtendedColumnSort<TData>[];
  pageCount?: number;
  onEdit?: (row: TData | undefined) => void;
  onDelete?: (row: TData | undefined) => void;
  filterFields?: DataTableFilterField<TData>[];
  advancedFilterFields?: DataTableAdvancedFilterField<TData>[];
  floatingBarOptions?: TableFloatingBarProps<TData>;
  columnActions?: TableColumnProps<TData>["addActions"];
  hideEditActions?: boolean;
}

export function Table<TData extends { id: string }>({
  data,
  columns,
  sorting,
  pageCount,
  onEdit,
  onDelete,
  filterFields: filterFieldsFn,
  advancedFilterFields: advancedFilterFieldsFn,
  floatingBarOptions,
  columnActions,
  hideEditActions,
}: TableProps<TData>) {
  const { featureFlags } = useFeatureFlags();
  const [rowAction, setRowAction] =
    React.useState<DataTableRowAction<TData> | null>(null);

  const memoizedColumns = React.useMemo(
    () =>
      getColumns({
        columns,
        setRowAction,
        addActions: columnActions,
        hideEdit: hideEditActions,
      }),
    [columns, columnActions, hideEditActions],
  );

  React.useEffect(() => {
    if (rowAction?.type === "update") {
      onEdit?.(rowAction.row.original);
    }
  }, [rowAction, onEdit]);

  /**
   * This component can render either a faceted filter or a search filter based on the `options` prop.
   *
   * @prop options - An array of objects, each representing a filter option. If provided, a faceted filter is rendered. If not, a search filter is rendered.
   *
   * Each `option` object has the following properties:
   * @prop {string} label - The label for the filter option.
   * @prop {string} value - The value for the filter option.
   * @prop {React.ReactNode} [icon] - An optional icon to display next to the label.
   * @prop {boolean} [withCount] - An optional boolean to display the count of the filter option.
   */
  const filterFields: DataTableFilterField<TData>[] = [
    {
      id: "q" as Extract<keyof TData, string>,
      label: "Name",
      placeholder: "Search ...",
    },
    ...(filterFieldsFn || []),
    // {
    //   id: "name" as Extract<keyof TData, string>,
    //   label: "Name",
    //   placeholder: "Filter name...",
    // },
    // {
    //   id: "status" as Extract<keyof TData, string>,
    //   label: "Status",
    //   options: [
    //     { value: "1", label: "Active" },
    //     { value: "0", label: "Inactive" },
    //   ],
    // },
  ];

  /**
   * Advanced filter fields for the data table.
   * These fields provide more complex filtering options compared to the regular filterFields.
   *
   * Key differences from regular filterFields:
   * 1. More field types: Includes 'text', 'multi-select', 'date', and 'boolean'.
   * 2. Enhanced flexibility: Allows for more precise and varied filtering options.
   * 3. Used with DataTableAdvancedToolbar: Enables a more sophisticated filtering UI.
   * 4. Date and boolean types: Adds support for filtering by date ranges and boolean values.
   */
  const advancedFilterFields: DataTableAdvancedFilterField<TData>[] = [
    ...(advancedFilterFieldsFn || []),
    {
      id: "createdAt" as Extract<keyof TData, string>,
      label: "Created at",
      type: "date",
    },
    {
      id: "updatedAt" as Extract<keyof TData, string>,
      label: "Updated at",
      type: "date",
    },
    // {
    //   id: "name" as Extract<keyof TData, string>,
    //   label: "Name",
    //   type: "text",
    // },
    // {
    //   id: "status" as Extract<keyof TData, string>,
    //   label: "Status",
    //   type: "multi-select",
    //   options: [
    //     { value: "1", label: "Active" },
    //     { value: "0", label: "Inactive" },
    //   ],
    // },
    // {
    //   id: "createdAt" as Extract<keyof TData, string>,
    //   label: "Created at",
    //   type: "date",
    // },
  ];

  const enableAdvancedTable = featureFlags.includes("advancedTable");
  const enableFloatingBar = featureFlags.includes("floatingBar");

  const { table } = useDataTable({
    data,
    columns: memoizedColumns,
    pageCount: pageCount || 10,
    filterFields,
    enableAdvancedFilter: enableAdvancedTable,
    initialState: {
      sorting: sorting || [],
      columnPinning: { right: ["actions"] },
      columnVisibility: {
        q: false,
      },
    },
    getRowId: (row) => row.id,
    shallow: false,
    clearOnDefault: true,
  });

  return (
    <>
      <DataTable
        table={table}
        floatingBar={
          enableFloatingBar ? (
            <TableFloatingBar table={table} {...floatingBarOptions} />
          ) : null
        }
      >
        {enableAdvancedTable ? (
          <DataTableAdvancedToolbar
            table={table}
            filterFields={advancedFilterFields}
            shallow={false}
          >
            <TableToolbarActions table={table} />
          </DataTableAdvancedToolbar>
        ) : (
          <DataTableToolbar table={table} filterFields={filterFields}>
            <TableToolbarActions table={table} />
          </DataTableToolbar>
        )}
      </DataTable>
      <DeleteModal
        open={rowAction?.type === "delete"}
        onOpenChange={() => setRowAction(null)}
        rows={rowAction?.row.original ? [rowAction.row.original] : []}
        showTrigger={false}
        onSuccess={() => rowAction?.row.toggleSelected(false)}
        onDelete={() => onDelete?.(rowAction?.row.original)}
      />
    </>
  );
}
