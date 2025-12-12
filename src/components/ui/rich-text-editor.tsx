"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type RichTextEditorProps = {
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
};

const toolbarButtons = [
  { label: "Bold", command: "bold" },
  { label: "Italic", command: "italic" },
  { label: "Underline", command: "underline" },
  { label: "Bullet", command: "insertUnorderedList" },
];

export function RichTextEditor({
  value,
  onChange,
  onBlur,
  disabled,
  placeholder = "Write your content here...",
  className,
}: RichTextEditorProps) {
  const editorRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (
      editorRef.current &&
      typeof value === "string" &&
      value !== editorRef.current.innerHTML
    ) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const handleInput = () => {
    if (!editorRef.current) return;
    onChange?.(editorRef.current.innerHTML);
  };

  const execCommand = (command: string) => {
    if (disabled) return;
    editorRef.current?.focus();
    document.execCommand(command);
    handleInput();
  };

  const isEmpty = !value || value === "<p><br></p>" || value === "<br>";

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap gap-2 rounded-md border p-2">
        {toolbarButtons.map((btn) => (
          <Button
            key={btn.command}
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => execCommand(btn.command)}
          >
            {btn.label}
          </Button>
        ))}
      </div>
      <div className="relative">
        {isEmpty && (
          <span className="pointer-events-none absolute left-3 top-2 text-sm text-muted-foreground">
            {placeholder}
          </span>
        )}
        <div
          ref={editorRef}
          className={cn(
            "min-h-[8rem] rounded-md border bg-background p-3 text-sm focus-within:outline-none focus:outline-none",
            disabled && "pointer-events-none opacity-70",
          )}
          contentEditable={!disabled}
          onInput={handleInput}
          onBlur={onBlur}
          aria-label={placeholder}
        />
      </div>
    </div>
  );
}

