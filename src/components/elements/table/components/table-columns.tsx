"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTableRowAction } from "@/types";
import { Icon } from "../../icon";

export interface TableColumnProps<TData> {
  addActions?: ({
    row,
    index,
    // isPending,
    // startTransition,
  }: {
    row: TData | null;
    index: number;
    isPending?: boolean;
    startTransition?: React.TransitionStartFunction;
  }) => React.ReactNode;
}

interface GetColumnsProps<TData> extends TableColumnProps<TData> {
  columns: ColumnDef<TData>[];
  setRowAction: React.Dispatch<
    React.SetStateAction<DataTableRowAction<TData> | null>
  >;
  hideEdit?: boolean;
}

export function getColumns<TData>({
  columns,
  setRowAction,
  addActions,
  hideEdit,
}: GetColumnsProps<TData>): ColumnDef<TData>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-0.5"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-0.5"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "q",
      enableHiding: false,
      enableSorting: false,
      enableGrouping: false,
      enableMultiSort: false,
      enablePinning: false,
      enableResizing: false,
      size: 1,
    },
    ...columns,
    {
      id: "actions",
      cell: function Cell({ row }) {
        // const [isUpdatePending, startUpdateTransition] = React.useTransition();

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                aria-label="Open menu"
                variant="ghost"
                className="flex size-8 p-0 data-[state=open]:bg-muted"
              >
                <Icon name="Ellipsis" className="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              {!hideEdit && (
                <DropdownMenuItem
                  onSelect={() => setRowAction({ row, type: "update" })}
                >
                  Edit
                </DropdownMenuItem>
              )}
              {addActions?.({
                row: row.original,
                index: row.index,
                // isPending: isUpdatePending,
                // startTransition: startUpdateTransition,
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => setRowAction({ row, type: "delete" })}
              >
                Delete
                <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
      size: 40,
    },
  ];
}
