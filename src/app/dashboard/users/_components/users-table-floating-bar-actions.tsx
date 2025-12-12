"use client";

import * as React from "react";
import { SelectTrigger } from "@radix-ui/react-select";
import { Row } from "@tanstack/react-table";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Icon } from "@/components/elements/icon";
import { useEditUser } from "@/lib/api/users/user";

export function UsersTableFloatingBarActions<T extends { _id: string }>({
  row,
}: {
  row: Row<T>[];
}) {
  const [action, setAction] = React.useState<"update-status">();
  const [isPending, startTransition] = React.useTransition();

  // Edit Query to update the status
  const { mutateAsync: updateStatus } = useEditUser();

  const statusOptions = [
    { label: "Active", value: "1" },
    { label: "Inactive", value: "0" },
  ];

  return (
    <>
      <Select
        onValueChange={(value) => {
          setAction("update-status");
          startTransition(async () => {
            toast.promise(
              Promise.all(
                row?.map((r) =>
                  updateStatus({
                    id: r.original._id,
                    data: { status: value },
                  }),
                ) || [],
              ),
              {
                loading: "Updating...",
                success: "Status updated",
                error: (err) => err,
              },
            );
          });
        }}
      >
        <Tooltip>
          <SelectTrigger asChild>
            <TooltipTrigger asChild>
              <Button
                variant="secondary"
                size="icon"
                className="size-7 border data-[state=open]:bg-accent data-[state=open]:text-accent-foreground"
                disabled={isPending}
              >
                {isPending && action === "update-status" ? (
                  <Icon
                    name="Loader"
                    className="size-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Icon
                    name="CircleCheck"
                    className="size-3.5"
                    aria-hidden="true"
                  />
                )}
              </Button>
            </TooltipTrigger>
          </SelectTrigger>
          <TooltipContent className="border bg-accent font-semibold text-foreground dark:bg-zinc-900">
            <p>Update status</p>
          </TooltipContent>
        </Tooltip>
        <SelectContent align="center">
          <SelectGroup>
            {statusOptions?.map((status) => (
              <SelectItem
                key={status?.value}
                value={status?.value}
                className="capitalize"
              >
                {status?.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </>
  );
}
