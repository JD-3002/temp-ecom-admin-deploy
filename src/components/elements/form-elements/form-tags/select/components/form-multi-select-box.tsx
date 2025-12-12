"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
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
import { Icon } from "../../../../icon";
import { useDebounce } from "@/hooks/use-debounce";

export interface Option {
  value: string;
  label: string;
  disabled?: boolean;
  description?: string;
  icon?: React.ReactNode;
}

export interface FormMultiSelectBoxProps<T> {
  /** Async function to fetch options */
  fetcher: (query?: string) => Promise<T[]>;
  /** Preload all data ahead of time */
  preload?: boolean;
  /** Function to filter options */
  filterFn?: (option: T, query: string) => boolean;
  /** Function to render each option */
  renderOption: (option: T) => React.ReactNode;
  /** Function to get the value from an option */
  getOptionValue: (option: T) => string;
  /** Function to get the display value for the selected option */
  getDisplayValue: (option: T) => React.ReactNode;
  /** Custom not found message */
  notFound?: React.ReactNode;
  /** Custom loading skeleton */
  loadingSkeleton?: React.ReactNode;
  /** Currently selected value */
  value: T[];
  /** Callback when selection changes */
  onChange: (value: T[]) => void;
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
}

export function FormMultiSelectBox<T>({
  fetcher,
  preload,
  filterFn,
  renderOption,
  getOptionValue,
  getDisplayValue,
  notFound,
  loadingSkeleton,
  label,
  placeholder = "Select...",
  value,
  onChange,
  disabled = false,
  className,
  triggerClassName,
  noResultsMessage,
  clearable = true,
}: FormMultiSelectBoxProps<T>) {
  const [mounted, setMounted] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [options, setOptions] = React.useState<T[]>([]);
  const [originalOptions, setOriginalOptions] = React.useState<T[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [selectedValues, setSelectedValues] = React.useState(value);
  const [inputValue, setInputValue] = React.useState<string>("");
  const debouncedSearchTerm = useDebounce(inputValue, preload ? 0 : 300);

  React.useEffect(() => {
    setMounted(true);
    setSelectedValues(value);
  }, [value]);

  // Effect for initial fetch
  React.useEffect(() => {
    const initializeOptions = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await fetcher(inputValue);
        setOriginalOptions(data);
        setOptions(data);
      } catch (err) {
        console.log("error", err);
        setError(
          err instanceof Error ? err.message : "Failed to fetch options",
        );
        setLoading(false);
      } finally {
        setLoading(false);
      }
    };

    if (!mounted) {
      initializeOptions();
    }
  }, [mounted, fetcher, value]);

  React.useEffect(() => {
    const fetchOptions = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await fetcher(debouncedSearchTerm);
        setOriginalOptions(data);
        setOptions(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch options",
        );
      } finally {
        setLoading(false);
      }
    };

    if (!mounted) {
      fetchOptions();
    } else if (!preload) {
      fetchOptions();
    } else if (preload) {
      if (debouncedSearchTerm) {
        setOptions(
          originalOptions.filter((option) =>
            filterFn ? filterFn(option, debouncedSearchTerm) : true,
          ),
        );
      } else {
        setOptions(originalOptions);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearchTerm, mounted, fetcher, preload, filterFn]);

  const handleUnselect = React.useCallback(
    (currentValue: T) => {
      setSelectedValues((prev) => prev.filter((v) => v !== currentValue));
      onChange(selectedValues);
    },
    [onChange, selectedValues],
  );

  const handleSelect = React.useCallback(
    (currentValue: T) => {
      setSelectedValues((prev) =>
        clearable && !prev.includes(currentValue)
          ? [...prev, currentValue]
          : prev.filter((v) => v !== currentValue),
      );
      onChange(selectedValues);
      //   setOpen(false);
    },
    [clearable, onChange, selectedValues],
  );

  // console.log(
  //   "options: ",
  //   options,
  //   "orgOptions: ",
  //   originalOptions,
  //   "selectedValues: ",
  //   selectedValues,
  // );

  return (
    <div className="max-w-full">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn(
              "w-full justify-between",
              disabled && "cursor-not-allowed opacity-50",
              triggerClassName,
            )}
            disabled={disabled}
          >
            <span className="truncate">
              {selectedValues.length === 0 && placeholder}
              {selectedValues.length === 1 &&
                getDisplayValue(selectedValues[0])}
              {selectedValues.length === 2 &&
                selectedValues
                  .map((value) => getDisplayValue(value))
                  .join(", ")}
              {selectedValues.length > 2 &&
                `${selectedValues.length} ${label.toLowerCase()} selected`}
            </span>
            {/* {selectedOption ? getDisplayValue(selectedOption) : placeholder} */}
            <Icon name="ChevronsUpDown" className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className={cn("w-auto p-0", className)}
          align="start"
          onEscapeKeyDown={() => setOpen(false)}
        >
          <Command shouldFilter={false}>
            <div className="relative w-full border-b">
              <CommandInput
                placeholder={`Search ${label.toLowerCase()}...`}
                value={inputValue}
                onValueChange={(value) => {
                  setInputValue(value);
                }}
              />
              {loading && options.length > 0 && (
                <div className="absolute top-1/2 right-2 flex -translate-y-1/2 transform items-center">
                  <Icon name="LoaderCircle" className="h-4 w-4 animate-spin" />
                </div>
              )}
            </div>
            <CommandList>
              {error && (
                <div className="text-destructive p-4 text-center">{error}</div>
              )}
              {loading &&
                options.length === 0 &&
                (loadingSkeleton || <DefaultLoadingSkeleton />)}
              {!loading &&
                !error &&
                options.length === 0 &&
                (notFound || (
                  <CommandEmpty>
                    {noResultsMessage ?? `No ${label.toLowerCase()} found.`}
                  </CommandEmpty>
                ))}
              <CommandGroup>
                {options.map((option) => {
                  const isActive = selectedValues.includes(
                    getOptionValue(option) as unknown as T,
                  );

                  return (
                    <CommandItem
                      key={getOptionValue(option)}
                      value={getOptionValue(option)}
                      onSelect={() => handleSelect(option)}
                    >
                      <Icon
                        name="Check"
                        className={cn(
                          "mr-2 h-4 w-4",
                          isActive ? "opacity-100" : "opacity-0",
                        )}
                      />
                      {renderOption(option)}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <div className="relative mt-1 -mb-24 h-24 overflow-y-auto">
        {selectedValues.map((value) => {
          const option = originalOptions.find(
            (option) => getOptionValue(option) === value,
          );

          return (
            <Badge
              key={getOptionValue(option!)}
              variant="secondary"
              className="mr-2 mb-2"
            >
              {getDisplayValue(option!)}
              <button
                className="ring-offset-background focus:ring-ring ml-1 cursor-pointer rounded-full outline-none focus:ring-2 focus:ring-offset-2"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleUnselect(value);
                  }
                }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={() => handleUnselect(value)}
              >
                <Icon
                  name="X"
                  className="text-muted-foreground hover:text-foreground size-3"
                />
              </button>
            </Badge>
          );
        })}
      </div>
    </div>
  );
}

function DefaultLoadingSkeleton() {
  return (
    <CommandGroup>
      {[1, 2, 3].map((i) => (
        <CommandItem key={i} disabled>
          <div className="flex w-full items-center gap-2">
            <div className="bg-muted h-6 w-6 animate-pulse rounded-full" />
            <div className="flex flex-1 flex-col gap-1">
              <div className="bg-muted h-4 w-24 animate-pulse rounded" />
              <div className="bg-muted h-3 w-16 animate-pulse rounded" />
            </div>
          </div>
        </CommandItem>
      ))}
    </CommandGroup>
  );
}
