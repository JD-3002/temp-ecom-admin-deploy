import React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const inputGroupVariants = cva(
  "w-full flex flex-row items-center border-input focus:border-primary",
  {
    variants: {
      borderStyle: {
        default: "border rounded-xl",
        bottom: "border-b rounded-none",
        none: "border-none",
      },
      size: {
        default: "h-16 px-6",
        sm: "h-8 px-2",
        md: "h-12 px-4",
      },
    },
    defaultVariants: {
      borderStyle: "default",
      size: "default",
    },
  }
);

type InputGroupProps = React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof inputGroupVariants>;

const InputGroup = React.forwardRef<HTMLDivElement, InputGroupProps>(
  ({ borderStyle, size, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(inputGroupVariants({ borderStyle, size, className }))}
        {...props}
      />
    );
  }
);

InputGroup.displayName = "InputGroup";

export default InputGroup;
