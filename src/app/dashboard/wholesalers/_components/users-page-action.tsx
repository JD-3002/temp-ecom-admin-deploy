"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";

import { Icon } from "@/components/elements/icon";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function UsersPageAction() {
  const pathname = usePathname();
  const name = pathname.split("/").pop();

  return (
    <Tooltip>
      <TooltipTrigger>
        <Button size={"icon"} asChild>
          <Link href={`/dashboard/wholesalers/form`}>
            <Icon name="Plus" className="h-4 w-4" />
          </Link>
        </Button>
      </TooltipTrigger>
      <TooltipContent className="bg-accent text-foreground border font-semibold dark:bg-zinc-900">
        <p>Add {name}</p>
      </TooltipContent>
    </Tooltip>
  );
}
