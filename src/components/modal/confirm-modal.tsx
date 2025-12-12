"use client";

import * as React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Spinner } from "../elements/spinner";

export interface ConfirmModalProps {
  children?: React.ReactNode;
  title: string;
  description?: string;
  btnCancelText?: string;
  btnSubmitText?: string;
  onSuccess?: () => void;
  onConfirm: () => void | Promise<void>;
}

export const ConfirmModal = ({
  children,
  title,
  description,
  btnCancelText = "Cancel",
  btnSubmitText = "Submit",
  onSuccess,
  onConfirm,
}: ConfirmModalProps) => {
  const [isConfirmPending, startConfirmTransition] = React.useTransition();

  const handleConfirm = (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => {
    startConfirmTransition(async () => {
      event.stopPropagation();
      onConfirm();

      onSuccess?.();
    });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger onClick={(e) => e.stopPropagation()} asChild>
        {children}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription>{description}</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={(e) => e.stopPropagation()}>
            {btnCancelText}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={isConfirmPending}
            onClick={handleConfirm}
          >
            {isConfirmPending && <Spinner size={"sm"} />}
            {btnSubmitText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
