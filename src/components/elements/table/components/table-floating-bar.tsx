"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import type { Row, Table } from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import { Portal } from "@/components/ui/portal";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DeleteModal } from "@/components/modal/delete-modal";
import { exportTableToCSV } from "@/lib/export";
import { Kbd } from "../../kbd";
import { Icon } from "../../icon";

export interface TableFloatingBarProps<T> {
  floatingActions?: (
    row?: Row<T>[],
    // isPending?: boolean,
    // startTransition?: React.TransitionStartFunction,
  ) => React.ReactNode;
  onDelete?: (rows: T[]) => void;
}

export function TableFloatingBar<T>({
  table,
  floatingActions,
  onDelete,
}: TableFloatingBarProps<T> & { table: Table<T> }) {
  const pathname = usePathname();
  const name = pathname.split("/").pop();
  const rows = table.getFilteredSelectedRowModel().rows;

  const [isPending, startTransition] = React.useTransition();
  const [action, setAction] = React.useState<"export" | "delete">();

  // Clear selection on Escape key press
  React.useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        table.toggleAllRowsSelected(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [table]);

  return (
    <>
      <Portal>
        <div className="fixed inset-x-0 bottom-6 z-50 mx-auto w-fit px-2.5">
          <div className="w-full overflow-x-auto">
            <div className="bg-background text-foreground mx-auto flex w-fit items-center gap-2 rounded-md border p-2 shadow-sm">
              <div className="flex h-7 items-center rounded-md border border-dashed pr-1 pl-2.5">
                <span className="text-xs whitespace-nowrap">
                  {rows.length} selected
                </span>
                <Separator orientation="vertical" className="mr-1 ml-2" />
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-5 hover:border"
                      onClick={() => table.toggleAllRowsSelected(false)}
                    >
                      <Icon
                        name="X"
                        className="size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-accent text-foreground flex items-center border px-2 py-1 font-semibold dark:bg-zinc-900">
                    <p className="mr-2">Clear selection</p>
                    <Kbd abbrTitle="Escape" variant="outline">
                      Esc
                    </Kbd>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Separator
                orientation="vertical"
                className="hidden h-5 sm:block"
              />
              <div className="flex items-center gap-1.5">
                {floatingActions?.(rows)}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="secondary"
                      size="icon"
                      className="size-7 border"
                      onClick={() => {
                        setAction("export");
                        startTransition(() => {
                          exportTableToCSV(table, {
                            excludeColumns: ["select", "actions"],
                            onlySelected: true,
                          });
                        });
                      }}
                      disabled={isPending}
                    >
                      {isPending && action === "export" ? (
                        <Icon
                          name="Loader"
                          className="size-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Icon
                          name="Download"
                          className="size-3.5"
                          aria-hidden="true"
                        />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-accent text-foreground border font-semibold dark:bg-zinc-900">
                    <p>Export {name}</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="secondary"
                      size="icon"
                      className="size-7 border"
                      onClick={() => {
                        setAction("delete");
                        // startTransition(async () => {
                        //   onDelete?.();
                        //   table.toggleAllRowsSelected(false);
                        // });
                      }}
                      disabled={isPending}
                    >
                      {isPending && action === "delete" ? (
                        <Icon
                          name="Loader"
                          className="size-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Icon
                          name="Trash2"
                          className="size-3.5"
                          aria-hidden="true"
                        />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-accent text-foreground border font-semibold dark:bg-zinc-900">
                    <p>Delete {name}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>
        </div>
      </Portal>

      <DeleteModal
        open={action === "delete"}
        onOpenChange={() => setAction(undefined)}
        rows={rows ? rows : []}
        showTrigger={false}
        onSuccess={() => table.toggleAllRowsSelected(false)}
        onDelete={() => onDelete?.(rows?.map((row) => row.original))}
      />
    </>
  );
}
