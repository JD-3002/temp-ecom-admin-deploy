"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import type { Row } from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Icon } from "../elements/icon";

interface DeleteDialogProps<T = unknown>
  extends React.ComponentPropsWithoutRef<typeof Dialog> {
  rows: Row<T>["original"][];
  showTrigger?: boolean;
  onSuccess?: () => void;
  onDelete?: (rows: T | T[]) => void | Promise<void>;
}

export function DeleteModal<T>({
  rows,
  showTrigger = true,
  onSuccess,
  onDelete,
  ...props
}: DeleteDialogProps<T>) {
  const pathname = usePathname();
  const name = pathname.split("/").pop();

  let single = "";
  if (name?.endsWith("s")) {
    single = name.slice(0, -1);
  } else if (name?.endsWith("ies")) {
    single = name.slice(0, -3) + "y";
  } else if (name?.endsWith("es")) {
    single = name.slice(0, -2);
  }

  const [isDeletePending, startDeleteTransition] = React.useTransition();
  const isDesktop = useMediaQuery("(min-width: 640px)");

  function handleDelete() {
    startDeleteTransition(async () => {
      await onDelete?.(rows);

      props.onOpenChange?.(false);
      onSuccess?.();
    });
  }

  if (isDesktop) {
    return (
      <Dialog {...props}>
        {showTrigger ? (
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Icon name="Trash" className="mr-2 size-4" aria-hidden="true" />
              Delete ({rows.length})
            </Button>
          </DialogTrigger>
        ) : null}
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you absolutely sure?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete your{" "}
              <span className="font-medium">{rows.length}</span>
              {rows.length === 1 ? ` ${single}` : ` ${name}`} from our servers.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:space-x-0">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              aria-label="Delete selected rows"
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeletePending}
            >
              {isDeletePending && (
                <Icon
                  name="Loader"
                  className="mr-2 size-4 animate-spin"
                  aria-hidden="true"
                />
              )}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer {...props}>
      {showTrigger ? (
        <DrawerTrigger asChild>
          <Button variant="outline" size="sm">
            <Icon name="Trash" className="mr-2 size-4" aria-hidden="true" />
            Delete ({rows.length})
          </Button>
        </DrawerTrigger>
      ) : null}
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Are you absolutely sure?</DrawerTitle>
          <DrawerDescription>
            This action cannot be undone. This will permanently delete your{" "}
            <span className="font-medium">{rows.length}</span>
            {rows.length === 1 ? ` ${single}` : ` ${name}`} from our servers.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="gap-2 sm:space-x-0">
          <DrawerClose asChild>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
          <Button
            aria-label="Delete selected rows"
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeletePending}
          >
            {isDeletePending && (
              <Icon
                name="Loader"
                className="mr-2 size-4 animate-spin"
                aria-hidden="true"
              />
            )}
            Delete
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
