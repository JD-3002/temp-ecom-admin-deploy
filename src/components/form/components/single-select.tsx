"use client";

import React, { useState } from "react";
import { TagInput } from "emblor";
import { cn } from "@/lib/utils";

type SingleSelectProps = {
  id: string;
  text: string;
  className?: string;
};

const SingleSelect = React.forwardRef<HTMLInputElement, SingleSelectProps>(
  ({ className, ...props }, ref) => {
    const [tags, setTags] = useState<SingleSelectProps[]>([]);
    const [activeTagIndex, setActiveTagIndex] = useState<number | null>(null);

    return (
      <TagInput
        tags={tags}
        setTags={setTags}
        placeholder="Add a tag"
        styleClasses={{
          input: "w-full sm:max-w-[350px]",
        }}
        activeTagIndex={activeTagIndex}
        setActiveTagIndex={setActiveTagIndex}
        className={cn(className)}
        ref={ref}
        {...props}
      />
    );
  }
);
SingleSelect.displayName = "Singleselect";

export { SingleSelect };
