import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps
  extends React.FieldsetHTMLAttributes<HTMLFieldSetElement> {
  children?: React.ReactNode;
  legendClassName?: string;
  legend: string;
  actions?: React.ReactNode;
}

const Fieldset = React.forwardRef<HTMLFieldSetElement, InputProps>(
  (
    { children, legend, actions, className, legendClassName, ...props },
    ref,
  ) => {
    return (
      <fieldset
        className={cn(
          "border-input placeholder:text-muted-foreground focus-visible:ring-ring flex w-full flex-col rounded-md border bg-transparent px-3 py-2 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        ref={ref}
        {...props}
      >
        <legend
          className={cn(
            "bg-secondary flex w-full items-center rounded-md px-4 py-3 font-medium uppercase",
            actions && "justify-between",
            legendClassName,
          )}
        >
          {legend}
          {actions && <div className="flex space-x-2">{actions}</div>}
        </legend>
        {children}
      </fieldset>
    );
  },
);
Fieldset.displayName = "Fieldset";

export { Fieldset };
