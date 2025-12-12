"use client";

import * as React from "react";
import {
  useFieldArray,
  UseFieldArrayReturn,
  type UseFieldArrayProps,
} from "react-hook-form";

import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import {
  Sortable,
  SortableContent,
  SortableOverlay,
} from "@/components/ui/sortable";

interface FormFieldArrayProps extends UseFieldArrayProps {
  children: (props: Omit<UseFieldArrayReturn, "move">) => React.ReactNode;
  className?: string;
  asChild?: boolean;
}

export function FormFieldArray({
  children,
  className,
  asChild,
  ...props
}: FormFieldArrayProps) {
  const { move, ...array } = useFieldArray(props);

  const [active, setActive] = React.useState(
    array.fields.map((item) => {
      return { id: item.id };
    }),
  );

  React.useEffect(() => {
    void setActive(
      array.fields.map((item) => {
        return { id: item.id };
      }),
    );
  }, [array.fields]);

  const ItemSlot = asChild ? Slot : "div";

  return (
    <Sortable
      value={active}
      getItemValue={(item) => item.id}
      onMove={({ activeIndex, overIndex }) => {
        void setActive((prevFilters) => {
          const newFilters = [...prevFilters];
          const [removed] = newFilters.splice(activeIndex, 1);
          if (!removed) return prevFilters;
          newFilters.splice(overIndex, 0, removed);
          return newFilters;
        });
        move(activeIndex, overIndex);
      }}
    >
      <SortableContent asChild>
        <ItemSlot
          className={cn(
            "flex flex-col gap-2 overflow-y-auto py-0.5 pr-1",
            className,
          )}
        >
          {children({ ...array })}
        </ItemSlot>
      </SortableContent>
      <SortableOverlay>
        <div className="flex items-center gap-2">
          <div className="bg-primary/10 h-8 min-w-[4.5rem] rounded-sm" />
          <div className="bg-primary/10 h-8 w-32 rounded-sm" />
          <div className="bg-primary/10 h-8 w-32 rounded-sm" />
          <div className="bg-primary/10 h-8 min-w-36 flex-1 rounded-sm" />
          <div className="bg-primary/10 size-8 shrink-0 rounded-sm" />
          <div className="bg-primary/10 size-8 shrink-0 rounded-sm" />
        </div>
      </SortableOverlay>
    </Sortable>
  );
}
