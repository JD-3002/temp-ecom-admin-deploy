"use client";

import React, { PropsWithChildren } from "react";

import {
  FormControl,
  FormDescription,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";

type FormElementItemContextType = FormElementItemType;

const FormElementItemContext = React.createContext<
  FormElementItemContextType | undefined
>(undefined);

function useFormItem() {
  const context = React.useContext(FormElementItemContext);
  if (!context) {
    throw new Error(
      "useFormItem must be used within a FormElementItemProvider",
    );
  }
  return context;
}

type FormElementItemType = {
  horizontal?: boolean;
  required?: boolean;
};

export type FormElementItemProps = PropsWithChildren &
  FormElementItemType & {
    className?: string;
  };

export default function FormElementItem({
  children,
  horizontal = false,
  required = false,
  className,
}: FormElementItemProps) {
  return (
    <FormElementItemContext.Provider value={{ horizontal, required }}>
      <FormItem
        className={cn(
          horizontal && "flex flex-wrap items-center space-y-0",
          className,
        )}
      >
        {children}
      </FormItem>
    </FormElementItemContext.Provider>
  );
}

type FormElementItemLabelProps = PropsWithChildren &
  React.ComponentProps<typeof FormLabel>;

FormElementItem.Label = function FormElementItemLabel({
  children,
  ...props
}: FormElementItemLabelProps) {
  const { horizontal, required } = useFormItem();
  return (
    <FormLabel
      className={cn(
        props.className,
        horizontal && "mb-0 w-2/12 max-w-full px-3 py-3.5",
        required && "after:text-destructive after:content-['_*']",
      )}
      {...props}
    >
      {children}
    </FormLabel>
  );
};

type FormElementItemControlProps = PropsWithChildren & {
  className?: string;
  description?: string;
};

FormElementItem.Control = function FormElementItemControl({
  children,
  className,
  description,
}: FormElementItemControlProps) {
  const { horizontal } = useFormItem();
  return (
    <div
      className={cn(
        "",
        horizontal && "mb-0 w-2/12 max-w-full flex-1 px-3 py-3.5",
      )}
    >
      <FormControl className={cn(className)}>{children}</FormControl>
      <FormDescription className="mt-0.5">{description}</FormDescription>
      <FormMessage className="mt-0.5" />
    </div>
  );
};
