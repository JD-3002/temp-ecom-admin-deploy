"use client";

import { usePathname, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";

import { Icon } from "@/components/elements/icon";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Link from "next/link";
import React, { useEffect } from "react";

export function ProductFormAction() {
  const [href, setHref] = React.useState("");
  const [isFormSubmitting, setIsFormSubmitting] = React.useState(false);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const name = pathname.split("/").pop();
  const id = searchParams.get("customer_id");

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const path = pathname.split("/");
    path.pop();
    const newPath = path.join("/");

    if (searchParams.has("product_id", id as string)) {
      params.delete("product_id");
    }

    setHref(`${newPath}?${params.toString()}`);
  }, [searchParams, pathname, id]);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link href={href}>
            <Button variant={"outline"} size={"icon"} form="form-user">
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
          <Button size={"icon"} form="form-product">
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
