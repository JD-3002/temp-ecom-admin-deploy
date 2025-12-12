"use client";

import React from "react";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { FormInputGroup } from "./components/form-input-group";
import {
  FormInputAutocomplete,
  type FormInputAutocompleteProps,
} from "./components/form-input-autocomplete";
import {
  FormInputPhone,
  type FormInputPhoneProps,
} from "./components/form-input-phone";
import {
  FormInputFile,
  type FormInputFileProps,
} from "./components/form-input-file";
import {
  FormInputDate,
  type FormInputDateProps,
} from "./components/form-input-date";
import {
  FormInputTime,
  type FormInputTimeProps,
} from "./components/form-input-time";
import {
  FormInputNumber,
  type FormInputNumberProps,
} from "./components/form-input-number";

// Define the allowed input types
type AllowedInputTypes =
  | "text"
  | "number"
  | "email"
  | "password"
  | "file"
  | "tel"
  | "hidden"
  | "date"
  | "time"
  | "autocomplete"
  | "phone";

// Omit type and prefix from InputHTMLAttributes
type SelectableInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "type | prefix"
> & {
  type?: AllowedInputTypes;
};

export interface FormInputOptions extends SelectableInputProps {
  inputGroup?: boolean;
  prepend?: {
    children?: React.ReactNode;
    className?: string;
  };
  append?: {
    children?: React.ReactNode;
    className?: string;
  };
  onlyNumbers?: boolean;
  onlyFloatNumbers?: boolean;
}

type FormInputTypeProps =
  | (Omit<FormInputAutocompleteProps, "type" | "prefix"> & {
      type: "autocomplete";
    })
  | (Omit<FormInputPhoneProps, "type" | "prefix"> & {
      type: "tel" | "phone";
    })
  | (Omit<FormInputNumberProps, "type" | "prefix"> & {
      type: "number";
    })
  | (FormInputDateProps & {
      type: "date";
    })
  | (FormInputTimeProps & {
      type: "time";
    })
  | (FormInputFileProps & {
      type: "file";
    })
  | (Omit<React.ComponentPropsWithoutRef<typeof Input>, "type" | "prefix"> & {
      type: Exclude<
        AllowedInputTypes,
        "autocomplete" | "phone" | "tel" | "number" | "date" | "time" | "file"
      >;
    });

export type FormInputProps = FormInputOptions & FormInputTypeProps;

export function FormInput({
  id,
  type = "text",
  className,
  placeholder,
  inputGroup,
  prepend,
  append,
  onlyNumbers,
  onlyFloatNumbers,
  ...props
}: FormInputProps) {
  if (type === "autocomplete") {
    return (
      <FormInputAutocomplete
        type={type}
        {...(props as FormInputAutocompleteProps)}
      />
    );
  }

  if (type === "tel" || type === "phone") {
    return (
      <FormInputPhone append={append} {...(props as FormInputPhoneProps)} />
    );
  }

  if (type === "number") {
    return (
      <FormInputNumber
        prepend={prepend}
        append={append}
        {...(props as FormInputNumberProps)}
      />
    );
  }

  if (type === "date") {
    return <FormInputDate {...(props as FormInputDateProps)} />;
  }

  if (type === "time") {
    return <FormInputTime {...(props as FormInputTimeProps)} />;
  }

  if (type === "file") {
    return <FormInputFile {...(props as FormInputFileProps)} />;
  }

  if (inputGroup) {
    return (
      <FormInputGroup
        id={id}
        type={type}
        className={cn(className)}
        placeholder={placeholder}
        inputGroup={inputGroup}
        prepend={prepend}
        append={append}
        pattern={
          onlyNumbers
            ? "^(\+)?[0-9\s]*$"
            : onlyFloatNumbers
              ? "^\d+((\.|\,)\d{2})?$"
              : undefined
        }
        {...props}
      />
    );
  }

  return (
    <Input
      id={id}
      type={type}
      className={cn("h-10 w-full", className)}
      placeholder={placeholder}
      pattern={
        onlyNumbers
          ? "^(\+)?[0-9\s]*$"
          : onlyFloatNumbers
            ? "^\d+((\.|\,)\d{2})?$"
            : undefined
      }
      {...props}
    />
  );
}
