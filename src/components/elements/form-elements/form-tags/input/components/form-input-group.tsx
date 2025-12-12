"use client";

import React from "react";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/elements/icon";
import { type FormInputOptions } from "../form-input";

export function FormInputGroup(props: FormInputOptions) {
  const {
    prepend,
    append,
    inputGroup,
    id,
    type,
    className,
    placeholder,
    required,
    ...rest
  } = props;
  const [visible, setVisible] = React.useState(false);

  return (
    <div
      className={cn(
        inputGroup &&
          "group border-input focus-within:ring-ring flex flex-wrap items-center rounded-md border focus-within:ring-1 focus-within:outline-none",
      )}
    >
      {prepend &&
        (typeof prepend.children === "string" ? (
          <div
            className={cn(
              "bg-muted text-muted-foreground flex h-10 items-center px-3",
              prepend.className,
            )}
          >
            {prepend.children}
          </div>
        ) : (
          prepend.children
        ))}
      <Input
        id={id}
        type={type === "password" ? (visible ? "text" : "password") : type}
        className={cn(
          "placeholder:text-muted-foreground flex h-10 w-full flex-1 rounded-md bg-transparent px-3 py-2 text-sm outline-none disabled:cursor-not-allowed disabled:opacity-50",
          inputGroup && "border-none focus-visible:ring-0",
          className,
        )}
        placeholder={placeholder}
        required={required}
        autoComplete="current-password"
        {...rest}
      />
      {type === "password" && (
        <Button
          variant={"ghost"}
          size={"icon"}
          type="button"
          tabIndex={-1}
          onClick={() => setVisible((prev) => !prev)}
          className="invisible flex h-10 w-10 items-center justify-center opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 hover:bg-transparent"
        >
          <Icon
            name={visible ? "EyeClosed" : "Eye"}
            className="hover:text-primary"
          />
        </Button>
      )}

      {append &&
        (typeof append.children === "string" ? (
          <div
            className={cn(
              "bg-muted text-muted-foreground flex h-10 items-center px-3",
              append.className,
            )}
          >
            {append.children}
          </div>
        ) : (
          append.children
        ))}
    </div>
  );
}
