"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  FormMultiSelect,
  type FormMultiSelectProps,
} from "./components/form-multi-select";
import {
  FormMultiSelectBox,
  type FormMultiSelectBoxProps,
} from "./components/form-multi-select-box";
import {
  FormAsyncSelect,
  type FormAsyncSelectProps,
} from "./components/form-async-select";
import { Icon } from "../../../icon";

type FormSelectTypeOptions = "single" | "multi" | "async";

type ShowMultiSelectValues = "inside" | "outside";

type FormSelectOptions = Omit<
  React.ComponentPropsWithoutRef<"select">,
  "value"
> & {
  type: FormSelectTypeOptions;
  showMultiSelectValues?: ShowMultiSelectValues;
};

type FormSelectSingleProps<T> = React.ComponentPropsWithoutRef<
  typeof Select
> & {
  /** Option lists. Not suitable for dynamic data, use type="async" instead and pass a fetcher function */
  options: T[];
  /** Function to render each option */
  renderOption: (option: T) => React.ReactNode;
  /** Function to get the value from an option */
  getOptionValue: (option: T) => string;
  /** Function to get the display value for the selected option */
  getDisplayValue: (option: T) => React.ReactNode;
  /** Custom not found message */
  notFound?: React.ReactNode;
  /** Currently selected value */
  value: string;
  /** Callback when selection changes */
  onValueChange: (value: string) => void;
  /** Label for the select field */
  label: string;
  /** Placeholder text when no selection */
  placeholder?: string;
  /** Disable the entire select */
  disabled?: boolean;
  /** Custom class names */
  className?: string;
  /** Custom trigger button class names */
  triggerClassName?: string;
  /** Custom no results message */
  noResultsMessage?: string;
  /** Allow clearing the selection */
  clearable?: boolean;
  /** If the list is long enough, then make it searchable else default select will be used */
  searchable?: boolean;
};

type FormSelectTypeProps<T> =
  | (FormSelectSingleProps<T> & {
      type: "single";
      showMultiSelectValues?: never;
    })
  | (FormMultiSelectProps<T> & {
      type: "multi";
      showMultiSelectValues: "inside";
    })
  | (FormMultiSelectBoxProps<T> & {
      type: "multi";
      showMultiSelectValues: "outside";
    })
  | (FormAsyncSelectProps<T> & {
      type: "async";
      showMultiSelectValues?: never;
    });

export type FormSelectProps<T> = FormSelectOptions & FormSelectTypeProps<T>;

export function FormSelect<T>({
  type,
  showMultiSelectValues,
  ...props
}: FormSelectProps<T>) {
  const {
    options = [],
    renderOption,
    getOptionValue,
    getDisplayValue,
    notFound,
    value,
    onValueChange,
    label,
    placeholder,
    disabled,
    className,
    triggerClassName,
    noResultsMessage,
    clearable = true,
    searchable,
  } = props as FormSelectSingleProps<T>;

  const [open, setOpen] = React.useState(false);
  const [selectedValue, setSelectedValue] = React.useState(value);
  const [selectedOption, setSelectedOption] = React.useState<T | null>(null);

  React.useEffect(() => {
    setSelectedValue(value);
  }, [value]);

  // Initialize selectedOption when options are loaded and value exists
  React.useEffect(() => {
    if (type === "single") {
      if (value && options.length > 0) {
        const option = options.find((opt) => getOptionValue(opt) === value);
        if (option) {
          setSelectedOption(option);
        }
      }
    }
  }, [type, value, options, getOptionValue]);

  const handleSelect = React.useCallback(
    (currentValue: string) => {
      const newValue =
        clearable && currentValue === selectedValue ? "" : currentValue;
      setSelectedValue(newValue);
      setSelectedOption(
        options.find((option) => getOptionValue(option) === newValue) || null,
      );
      onValueChange?.(newValue);
      setOpen(false);
    },
    [options, getOptionValue, onValueChange, selectedValue, clearable],
  );

  if (type === "multi" && showMultiSelectValues === "inside") {
    return <FormMultiSelect<T> {...(props as FormMultiSelectProps<T>)} />;
  }

  if (type === "multi" && showMultiSelectValues === "outside") {
    return <FormMultiSelectBox<T> {...(props as FormMultiSelectBoxProps<T>)} />;
  }

  if (type === "async") {
    return <FormAsyncSelect<T> {...(props as FormAsyncSelectProps<T>)} />;
  }

  if (searchable) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn(
              "w-[200px] justify-between",
              disabled && "cursor-not-allowed opacity-50",
              triggerClassName,
            )}
            disabled={disabled}
          >
            {selectedOption ? getDisplayValue(selectedOption) : placeholder}
            <Icon
              name="ChevronsUpDown"
              className="ml-2 h-4 w-4 shrink-0 opacity-50"
            />
          </Button>
        </PopoverTrigger>
        <PopoverContent className={cn("p-0", className)}>
          <Command>
            <CommandInput placeholder={placeholder} />
            <CommandList>
              {options.length === 0 &&
                (notFound || (
                  <CommandEmpty>
                    {noResultsMessage ?? `No ${label.toLowerCase()} found.`}
                  </CommandEmpty>
                ))}
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={getOptionValue(option)}
                    value={getOptionValue(option)}
                    onSelect={handleSelect}
                  >
                    {renderOption(option)}
                    <Icon
                      name="Check"
                      className={cn(
                        "ml-auto",
                        value === getOptionValue(option)
                          ? "opacity-100"
                          : "opacity-0",
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Select onValueChange={handleSelect} defaultValue={selectedValue}>
      <SelectTrigger disabled={disabled} className={cn(triggerClassName)}>
        <SelectValue placeholder={noResultsMessage ?? placeholder} />
      </SelectTrigger>
      <SelectContent className={cn(className)}>
        {/* {options.length === 0 &&
          (notFound || (
            <SelectItem value="" disabled>
              {noResultsMessage ?? `No ${label.toLowerCase()} found.`}
            </SelectItem>
          ))} */}
        {options.map((option) => (
          <SelectItem
            key={getOptionValue(option)}
            value={getOptionValue(option)}
            disabled={getOptionValue(option) === selectedValue}
          >
            {renderOption(option)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
