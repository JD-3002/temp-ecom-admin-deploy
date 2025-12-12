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

export function UserFormAction() {
  const pathname = usePathname();
  const name = pathname.split("/").pop();
  const [href, setHref] = React.useState("");
  const searchParams = useSearchParams();
  const id = searchParams.get("user_id");

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const path = pathname.split("/");
    path.pop();
    const newPath = path.join("/");

    if (id) {
      params.delete("user_id");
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
          <Button size={"icon"} form="form-user">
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
