import Image, { type ImageProps } from "next/image";

import { cn } from "@/lib/utils";

interface LogoProps extends Omit<ImageProps, "src" | "alt"> {
  parentClassName?: string;
  onlyName?: boolean;
  onlyMark?: boolean;
  src?: string;
  alt?: string;
}

export function Logo({
  parentClassName,
  onlyName,
  onlyMark,
  src,
  alt,
  className,
  ...props
}: LogoProps) {
  if (onlyMark) {
    return (
      <span
        className={cn("relative flex h-full w-full items-center", parentClassName)}
      >
        <Image
          src={src || "/logo/mark.svg"}
          alt={alt || "Popaya Technologies"}
          className={cn("object-cover", className)}
          fill
          priority
          {...props}
        />
      </span>
    );
  }

  if (onlyName) {
    return (
      <span
        className={cn("relative flex h-full w-full items-center", parentClassName)}
      >
        <Image
          src="/logo/name.png"
          alt="Popaya Technologies"
          className={cn("object-cover", className)}
          fill
          priority
          {...props}
        />
      </span>
    );
  }

  return (
    <span className={cn("relative flex h-full w-full items-center", parentClassName)}>
      <Image
        src={src || "/logo/full.png"}
        alt={alt || "Popaya Technologies"}
        className={cn("object-cover", className)}
        fill
        priority
        {...props}
      />
    </span>
  );
}
