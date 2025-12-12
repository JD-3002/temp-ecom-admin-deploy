import { memo } from "react";
import { icons, LucideProps } from "lucide-react";

import { cn } from "@/lib/utils";

export type IconProps = LucideProps & {
  name: keyof typeof icons;
  className?: string;
  strokeWidth?: number;
};

export const Icon = memo(
  ({ name, className, strokeWidth, ...props }: IconProps) => {
    const IconComponent = icons[name];

    if (!IconComponent) {
      return null;
    }

    return (
      <IconComponent
        className={cn("h-4 w-4", className)}
        strokeWidth={strokeWidth || 2.5}
        {...props}
      />
    );
  },
);

Icon.displayName = "Icon";
