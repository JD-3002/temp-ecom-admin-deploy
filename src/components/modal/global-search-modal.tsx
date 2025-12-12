"use client";

import { Fragment, useEffect } from "react";
import { useRouter } from "next/navigation";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { useGlobalSearchStore } from "@/lib/store/modal/global-search";
import { NavMenuProps } from "../layout/sidebar/components/nav-menu";
import { NavItems } from "../layout/components/nav-items";

export const GlobalSearchModal = () => {
  const router = useRouter();
  const { isOpen, onClose, toggle } = useGlobalSearchStore((state) => state);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggle();
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [router, toggle]);

  const onSelect = (value: string) => {
    router.push(value);
    onClose();
  };

  return (
    <CommandDialog open={isOpen} onOpenChange={onClose}>
      <VisuallyHidden>
        <DialogTitle>Command</DialogTitle>
        <DialogDescription>Search for commands or settings</DialogDescription>
      </VisuallyHidden>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandMenuItem items={NavItems as never} onSelect={onSelect} />
      </CommandList>
    </CommandDialog>
  );
};

interface CommandMenuItemProps extends NavMenuProps {
  onSelect?: (value: string) => void;
}

function CommandMenuItem({ items, onSelect }: CommandMenuItemProps) {
  const handleSelect = (value: string) => {
    onSelect?.(value);
  };

  return (
    <>
      {items.map((item, index) => (
        <Fragment key={item.title}>
          <CommandGroup heading={item.title}>
            {item.items.length > 0
              ? item.items.map((item, index) => (
                  <Fragment key={item.title}>
                    {item.items?.length ? (
                      <>
                        <CommandGroup heading={item.title}>
                          {item.items?.map((subItem) => (
                            <CommandItem
                              key={subItem.title}
                              value={subItem.url}
                              onSelect={(value) => handleSelect(value)}
                            >
                              <span>{subItem.title}</span>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                        {index < item.items.length - 1 && <CommandSeparator />}
                      </>
                    ) : (
                      <CommandItem
                        value={item.url}
                        onSelect={(value) => handleSelect(value)}
                      >
                        <span>{item.title}</span>
                      </CommandItem>
                    )}
                  </Fragment>
                ))
              : null}
          </CommandGroup>
          {index < items.length - 1 && <CommandSeparator />}
        </Fragment>
      ))}
    </>
  );
}
