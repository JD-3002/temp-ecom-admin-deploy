"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/elements/icon";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function BrandFormAction() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const name = pathname.split("/").pop();
  const [href, setHref] = React.useState("/dashboard/brand");

  React.useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const segments = pathname.split("/");
    segments.pop();
    const basePath = segments.join("/") || "/";

    if (searchParams.has("brand_id")) {
      params.delete("brand_id");
    }

    const queryString = params.toString();
    setHref(queryString ? `${basePath}?${queryString}` : basePath);
  }, [pathname, searchParams]);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link href={href}>
            <Button variant="outline" size="icon" form="form-brand">
              <Icon name="Undo" className="h-4 w-4" />
            </Button>
          </Link>
        </TooltipTrigger>
        <TooltipContent className="bg-accent text-foreground border font-semibold dark:bg-zinc-900">
          <p>Cancel {name}</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button size="icon" form="form-brand">
            <Icon name="Save" className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent className="bg-accent text-foreground border font-semibold dark:bg-zinc-900">
          <p>Save {name}</p>
        </TooltipContent>
      </Tooltip>
    </>
  );
}

