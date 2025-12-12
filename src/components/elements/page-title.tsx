import * as React from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { Icon } from "./icon";

interface PageTitleProps extends React.ComponentPropsWithoutRef<"h2"> {
  className?: string;
  children: React.ReactNode;
}

function Title({ children, className, ...props }: PageTitleProps) {
  return (
    <h2
      className={cn(
        "text-4xl font-bold tracking-tight max-md:text-2xl",
        className,
      )}
      {...props}
    >
      {children}
    </h2>
  );
}

interface PageSubTitleProps extends React.ComponentPropsWithoutRef<"span"> {
  className?: string;
  children: React.ReactNode;
}

function SubTitle({ children, className, ...props }: PageSubTitleProps) {
  return (
    <span className={cn("text-base max-md:text-sm", className)} {...props}>
      {children}
    </span>
  );
}

interface PageBreadcrumbProps extends React.ComponentPropsWithoutRef<"ol"> {
  breadcrumbs: {
    title: string;
    href: string;
  }[];
}

function Breadcrumbs({ breadcrumbs }: PageBreadcrumbProps) {
  return (
    <ol className="flex items-center gap-1 text-sm text-muted-foreground">
      {breadcrumbs.map((breadcrumb, index) =>
        index !== breadcrumbs.length - 1 ? (
          <li key={index} className="inline-flex items-center gap-x-1">
            <Link
              href={breadcrumb.href}
              className="text-primary hover:underline"
            >
              <span>{breadcrumb.title}</span>
            </Link>
            {index < breadcrumbs.length - 1 && (
              <Icon name="ChevronRight" className="h-3 w-3" />
            )}
          </li>
        ) : (
          <li key={index}>
            <span className="text-sm text-muted-foreground">
              {breadcrumb.title}
            </span>
          </li>
        ),
      )}
    </ol>
  );
}

export const Page = {
  Title,
  SubTitle,
  Breadcrumbs,
};
