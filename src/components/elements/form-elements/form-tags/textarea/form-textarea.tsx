import * as React from "react";

import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";

type FormTextareaOptions = React.ComponentPropsWithoutRef<typeof Textarea>;

type FormTextareaProps = FormTextareaOptions;

export function FormTextarea({
  className,
  rows = 5,
  ...props
}: FormTextareaProps) {
  return (
    <Textarea
      className={cn(
        "placeholder:text-muted-foreground w-full rounded-md bg-transparent px-3 py-2 text-sm outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      rows={rows}
      {...props}
    />
  );
}
