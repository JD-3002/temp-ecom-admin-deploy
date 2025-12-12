"use client";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/elements/icon";
import { useDetectOS } from "@/hooks/use-detect-os";
import { useGlobalSearchStore } from "@/lib/store/modal/global-search";

export default function GlobalSearch() {
  const os = useDetectOS();
  const { onOpen } = useGlobalSearchStore((state) => state);

  return (
    <div className="w-full space-y-2">
      <Button
        variant="outline"
        className="relative h-9 w-full justify-start rounded-lg bg-background text-sm font-normal text-muted-foreground shadow-none sm:pr-12 md:w-40 lg:w-64"
        onClick={() => onOpen()}
      >
        <Icon name="Search" className="h-4 w-4" />
        Search...
        <kbd className="pointer-events-none absolute right-[0.3rem] top-[0.3rem] hidden h-6 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">
            {os?.toLowerCase() === "macos" ? "⌘" : "CTRL"}
          </span>
          K
        </kbd>
      </Button>
    </div>
  );
}
