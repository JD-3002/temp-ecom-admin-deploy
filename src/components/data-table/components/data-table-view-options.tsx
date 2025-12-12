"use client";

import type { Column, Table } from "@tanstack/react-table";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn, toSentenceCase } from "@/table-lib/lib/utils";
import { Check, GripVertical, RotateCcw, Settings2 } from "lucide-react";
import { CommandSeparator } from "cmdk";

interface DataTableViewOptionsProps<TData> {
  table: Table<TData>;
  columnMapping?: Record<string, string>;
  size?: "sm" | "default" | "lg";
}

const COLUMN_ORDER_STORAGE_KEY = "data-table-column-order";

export function DataTableViewOptions<TData>({
  table,
  columnMapping,
  size = "default",
}: DataTableViewOptionsProps<TData>) {
  const [draggedColumnId, setDraggedColumnId] = React.useState<string | null>(
    null,
  );
  const [dropPosition, setDropPosition] = React.useState<{
    columnId: string;
    position: "before" | "after";
  } | null>(null);

  const columns = React.useMemo(
    () =>
      table
        .getAllColumns()
        .filter(
          (column) =>
            typeof column.accessorFn !== "undefined" && column.getCanHide(),
        ),
    [table],
  );

  // Load column order from localStorage on initial render
  React.useEffect(() => {
    try {
      const savedOrder = localStorage.getItem(COLUMN_ORDER_STORAGE_KEY);
      if (savedOrder) {
        const columnOrder = JSON.parse(savedOrder);
        table.setColumnOrder(columnOrder);
      }
    } catch (error) {
      console.error("Error loading column order:", error);
    }
  }, [table]);

  // Save column order to localStorage when it changes
  const saveColumnOrder = React.useCallback((columnOrder: string[]) => {
    try {
      localStorage.setItem(
        COLUMN_ORDER_STORAGE_KEY,
        JSON.stringify(columnOrder),
      );
    } catch (error) {
      console.error("Error saving column order:", error);
    }
  }, []);

  const handleDragStart = (e: React.DragEvent, columnId: string) => {
    setDraggedColumnId(columnId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", columnId);
  };

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";

    if (!draggedColumnId || draggedColumnId === columnId) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const relativeY = e.clientY - rect.top;
    const position = relativeY < rect.height / 2 ? "before" : "after";

    setDropPosition({ columnId, position });
  };

  const handleDragLeave = () => {
    setDropPosition(null);
  };

  const handleDrop = (e: React.DragEvent, targetColumnId: string) => {
    e.preventDefault();
    setDropPosition(null);

    if (!draggedColumnId || draggedColumnId === targetColumnId) return;

    const currentOrder =
      table.getState().columnOrder.length > 0
        ? [...table.getState().columnOrder]
        : table.getAllLeafColumns().map((d) => d.id);

    const draggedIndex = currentOrder.indexOf(draggedColumnId);
    const targetIndex = currentOrder.indexOf(targetColumnId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    const newOrder = [...currentOrder];
    newOrder.splice(draggedIndex, 1); // Remove dragged column

    // Insert at the correct position based on drop position
    const insertIndex =
      dropPosition?.position === "before" ? targetIndex : targetIndex + 1;

    newOrder.splice(insertIndex, 0, draggedColumnId);

    table.setColumnOrder(newOrder);
    saveColumnOrder(newOrder);
    setDraggedColumnId(null);
  };

  const resetColumnOrder = () => {
    table.setColumnOrder([]);
    localStorage.removeItem(COLUMN_ORDER_STORAGE_KEY);
  };

  const getColumnLabel = (column: Column<TData, unknown>) => {
    if (columnMapping && column.id in columnMapping) {
      return columnMapping[column.id];
    }
    return (
      (column.columnDef.meta as { label?: string })?.label ??
      column.id.replace(/_/g, " ")
    );
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          aria-label="Toggle columns"
          variant="outline"
          size={size}
          className="ml-auto hidden lg:flex"
        >
          <Settings2 className="mr-2 h-4 w-4" />
          View
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[220px] p-0">
        <Command>
          <CommandInput placeholder="Search columns..." />
          <CommandList>
            <CommandEmpty>No columns found.</CommandEmpty>
            <CommandGroup>
              {table.getState().columnOrder.length > 0
                ? table
                    .getState()
                    .columnOrder.map((columnId) => table.getColumn(columnId))
                    .filter((column) => column && columns.includes(column))
                    .map((column) => {
                      if (!column) return null;
                      return (
                        <React.Fragment key={column.id}>
                          {dropPosition?.columnId === column.id &&
                            dropPosition.position === "before" && (
                              <div className="mx-2 h-1 rounded-full bg-blue-500" />
                            )}
                          <CommandItem
                            onSelect={() =>
                              column.toggleVisibility(!column.getIsVisible())
                            }
                            draggable
                            onDragStart={(e) => handleDragStart(e, column.id)}
                            onDragOver={(e) => handleDragOver(e, column.id)}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, column.id)}
                            className={cn(
                              "flex cursor-grab items-center",
                              draggedColumnId === column.id && "opacity-50",
                            )}
                          >
                            <GripVertical className="mr-2 h-4 w-4 cursor-grab" />
                            <span className="flex-grow truncate capitalize">
                              {toSentenceCase(getColumnLabel(column))}
                            </span>
                            <Check
                              className={cn(
                                "ml-auto h-4 w-4",
                                column.getIsVisible()
                                  ? "opacity-100"
                                  : "opacity-0",
                              )}
                            />
                          </CommandItem>
                          {dropPosition?.columnId === column.id &&
                            dropPosition.position === "after" && (
                              <div className="mx-2 h-1 rounded-full bg-blue-500" />
                            )}
                        </React.Fragment>
                      );
                    })
                : columns.map((column) => (
                    <React.Fragment key={column.id}>
                      {dropPosition?.columnId === column.id &&
                        dropPosition.position === "before" && (
                          <div className="mx-2 h-1 rounded-full bg-blue-500" />
                        )}
                      <CommandItem
                        onSelect={() =>
                          column.toggleVisibility(!column.getIsVisible())
                        }
                        draggable
                        onDragStart={(e) => handleDragStart(e, column.id)}
                        onDragOver={(e) => handleDragOver(e, column.id)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, column.id)}
                        className={cn(
                          "flex cursor-grab items-center",
                          draggedColumnId === column.id && "opacity-50",
                        )}
                      >
                        <GripVertical className="mr-2 h-4 w-4 cursor-grab" />
                        <span className="flex-grow truncate capitalize">
                          {toSentenceCase(getColumnLabel(column))}
                        </span>
                        <Check
                          className={cn(
                            "ml-auto h-4 w-4",
                            column.getIsVisible() ? "opacity-100" : "opacity-0",
                          )}
                        />
                      </CommandItem>
                      {dropPosition?.columnId === column.id &&
                        dropPosition.position === "after" && (
                          <div className="mx-2 h-1 rounded-full bg-blue-500" />
                        )}
                    </React.Fragment>
                  ))}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup>
              <CommandItem
                onSelect={resetColumnOrder}
                className="cursor-pointer justify-center text-center"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset Column Order
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
