import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useDebounce } from "@/hooks/use-debounce";
import { Icon } from "@/components/elements/icon";

/**
 * Variants for the multi-select component to handle different styles.
 * Uses class-variance-authority (cva) to define different styles based on "variant" prop.
 */
const multiSelectVariants = cva(
  "m-1 transition ease-in-out delay-150 hover:-translate-y-1 hover:scale-110 duration-300",
  {
    variants: {
      variant: {
        default:
          "border-foreground/10 text-foreground bg-card hover:bg-card/80",
        secondary:
          "border-foreground/10 bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        inverted: "inverted",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

/**
 * An array of option objects to be displayed in the multi-select component.
 * Each option object has a label, value, and an optional icon.
 */
export interface Option {
  /** The text to display for the option. */
  label: string;
  /** The unique value associated with the option. */
  value: string;
  /** Optional icon component to display alongside the option. */
  icon?: React.ComponentType<{ className?: string }>;
}

/**
 * Props for MultiSelect component
 */
export type FormMultiSelectProps<T> = VariantProps<
  typeof multiSelectVariants
> & {
  /**
   * A function to fetch the options to be displayed in the multi-select component.
   * Receives an optional query string to filter the options.
   */
  fetcher: (query?: string) => Promise<T[]>;

  /**
   * A boolean to preload all data ahead of time.
   * Optional, defaults to false.
   */
  preload?: boolean;

  /**
   * A function to filter the options based on the query string.
   * Receives the option object and the query string and returns a boolean value.
   * Optional, defaults to true.
   */
  filterFn?: (option: T, query: string) => boolean;

  /**
   * A function to render the option object as a component to be displayed in the multi-select component.
   * Receives the option object and returns a React component.
   */
  renderOption: (option: T) => React.ReactNode;

  /**
   * A function to get the value from the option object.
   * Receives the option object and returns a string value.
   */
  getOptionValue: (option: T) => string;

  /**
   * A function to get the display value for the selected option.
   * Receives the option object and returns a React component.
   */
  getDisplayValue: (option: T) => React.ReactNode;

  /**
   * A custom message to display when no results are found.
   * Optional, defaults to "No options found".
   */
  notFound?: React.ReactNode;

  /**
   * A custom loading skeleton to display when fetching options.
   * Optional, defaults to a default loading skeleton component.
   */
  loadingSkeleton?: React.ReactNode;

  /**
   * Callback function triggered when the selected values change.
   * Receives an array of the new selected values.
   */
  onChange: (value: T[]) => void;

  /** The default selected values when the component mounts. */
  value: T[];

  /** The label for the multi-select component. */
  label: string;

  /**
   * Placeholder text to be displayed when no values are selected.
   * Optional, defaults to "Select options".
   */
  placeholder?: string;

  /**
   * Maximum number of items to display. Extra selected items will be summarized.
   * Optional, defaults to 3.
   */
  maxCount?: number;

  /**
   * The modality of the popover. When set to true, interaction with outside elements
   * will be disabled and only popover content will be visible to screen readers.
   * Optional, defaults to false.
   */
  modalPopover?: boolean;

  /**
   * Additional class names to apply custom styles to the multi-select component.
   * Optional, can be used to add custom styles.
   */
  className?: string;

  /**
   * A custom message to display when no results are found.
   * Optional, defaults to "No options found".
   */
  noResultsMessage?: string;

  /**
   * Ref for the button element.
   */
  ref?: React.RefObject<HTMLButtonElement>;
};

export function FormMultiSelect<T>({
  fetcher,
  preload = false,
  filterFn,
  renderOption,
  getOptionValue,
  getDisplayValue,
  notFound,
  loadingSkeleton,
  onChange,
  variant,
  value = [],
  label,
  placeholder = "Select options",
  maxCount = 3,
  modalPopover = false,
  className,
  noResultsMessage,
  ref,
}: FormMultiSelectProps<T>) {
  const [mounted, setMounted] = React.useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);
  const [options, setOptions] = React.useState<T[]>([]);
  const [originalOptions, setOriginalOptions] = React.useState<T[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [selectedValues, setSelectedValues] = React.useState(value);
  const [selectedOptions, setSelectedOptions] = React.useState<T[] | null>([]);
  const [inputValue, setInputValue] = React.useState<string>("");
  const debouncedSearchTerm = useDebounce(inputValue, preload ? 0 : 300);

  React.useEffect(() => {
    setMounted(true);
    setSelectedValues(value);
  }, [value]);

  React.useEffect(() => {
    if (value && value.length > 0 && options.length > 0) {
      const selectedOptions = options.filter((option) =>
        value.includes(getOptionValue(option) as any),
      );
      if (selectedOptions.length > 0) {
        setSelectedOptions(selectedOptions);
      }
    }
  }, [value, options, getOptionValue]);

  React.useEffect(() => {
    const initializeOptions = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await fetcher(inputValue);
        setOriginalOptions(data);
        setOptions(data);
      } catch (err) {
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
  }, [mounted, fetcher, inputValue]);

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

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      setIsPopoverOpen(true);
    } else if (event.key === "Backspace" && !event.currentTarget.value) {
      const newSelectedValues = [...selectedValues];
      newSelectedValues.pop();
      setSelectedValues(newSelectedValues);
      setSelectedOptions(
        options.filter((option) =>
          newSelectedValues.includes(getOptionValue(option) as any),
        ),
      );
      onChange(newSelectedValues);
    }
  };

  const toggleOption = React.useCallback(
    (option: T) => {
      const newSelectedValues = selectedValues.includes(
        getOptionValue(option) as any,
      )
        ? selectedValues.filter((value) => value !== getOptionValue(option))
        : [...selectedValues, getOptionValue(option) as any];
      setSelectedValues(newSelectedValues);
      setSelectedOptions(
        options.filter((option) =>
          newSelectedValues.includes(getOptionValue(option) as any),
        ),
      );
      onChange(newSelectedValues);
    },
    [onChange, selectedValues],
  );

  const handleClear = () => {
    setSelectedValues([]);
    setSelectedOptions([]);
    onChange([]);
  };

  const handleTogglePopover = () => {
    setIsPopoverOpen((prev) => !prev);
  };

  const clearExtraOptions = () => {
    const newSelectedValues = selectedValues.slice(0, maxCount);
    setSelectedValues(newSelectedValues);
    setSelectedOptions(
      options.filter((option) =>
        newSelectedValues.includes(getOptionValue(option) as any),
      ),
    );
    onChange(newSelectedValues);
  };

  const toggleAll = () => {
    if (selectedValues.length === options.length) {
      handleClear();
    } else {
      const allValues = options.map((option) => option);
      setSelectedValues(allValues);
      setSelectedOptions(allValues);
      onChange(allValues);
    }
  };

  return (
    <Popover
      open={isPopoverOpen}
      onOpenChange={setIsPopoverOpen}
      modal={modalPopover}
    >
      <PopoverTrigger asChild>
        <Button
          ref={ref}
          onClick={handleTogglePopover}
          className={cn(
            "flex h-auto min-h-10 w-full items-center justify-between rounded-md border bg-inherit p-1 hover:bg-inherit [&_svg]:pointer-events-auto",
            className,
          )}
        >
          {selectedValues.length > 0 ? (
            <div className="flex w-full items-center justify-between">
              <div className="flex flex-wrap items-center">
                {selectedOptions?.slice(0, maxCount).map((value) => {
                  return (
                    <Badge
                      key={getOptionValue(value)}
                      className={cn(multiSelectVariants({ variant }))}
                    >
                      {getDisplayValue(value)}
                      <span className="ml-2 cursor-pointer">
                        <Icon
                          name="CircleX"
                          className="h-4 w-4"
                          onClick={(event) => {
                            event.stopPropagation();
                            toggleOption(value);
                          }}
                        />
                      </span>
                    </Badge>
                  );
                })}
                {selectedValues.length > maxCount && (
                  <Badge
                    className={cn(
                      "text-foreground border-foreground/1 bg-transparent hover:bg-transparent",
                      multiSelectVariants({ variant }),
                    )}
                  >
                    {`+ ${selectedValues.length - maxCount} more`}
                    <Icon
                      name="CircleX"
                      className="ml-2 h-4 w-4 cursor-pointer"
                      onClick={(event) => {
                        event.stopPropagation();
                        clearExtraOptions();
                      }}
                    />
                  </Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <Icon
                  name="X"
                  className="text-muted-foreground mx-2 h-4 cursor-pointer"
                  onClick={(event) => {
                    event.stopPropagation();
                    handleClear();
                  }}
                />
                <Separator
                  orientation="vertical"
                  className="flex h-full min-h-6"
                />
                <Icon
                  name="ChevronDown"
                  className="text-muted-foreground mx-2 h-4 cursor-pointer"
                />
              </div>
            </div>
          ) : (
            <div className="mx-auto flex w-full items-center justify-between">
              <span className="text-muted-foreground mx-3 text-sm">
                {placeholder}
              </span>
              <Icon
                name="ChevronDown"
                className="text-muted-foreground mx-2 h-4 cursor-pointer"
              />
            </div>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0"
        align="start"
        onEscapeKeyDown={() => setIsPopoverOpen(false)}
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={`Search ${label.toLowerCase()}...`}
            value={inputValue}
            onValueChange={(value) => {
              setInputValue(value);
            }}
            onKeyDown={handleInputKeyDown}
          />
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
              <CommandItem
                key="all"
                onSelect={toggleAll}
                className="cursor-pointer"
              >
                <div
                  className={cn(
                    "border-primary mr-2 flex h-4 w-4 items-center justify-center rounded-sm border",
                    selectedValues.length === options.length
                      ? "bg-primary text-primary-foreground"
                      : "opacity-50 [&_svg]:invisible",
                  )}
                >
                  <Icon name="Check" className="h-4 w-4" />
                </div>
                <span>(Select All)</span>
              </CommandItem>
              {options.map((option) => {
                const isSelected = selectedValues.includes(
                  getOptionValue(option) as any,
                );

                return (
                  <CommandItem
                    key={getOptionValue(option)}
                    value={getOptionValue(option)}
                    onSelect={() => toggleOption(option)}
                    className="cursor-pointer"
                  >
                    <div
                      className={cn(
                        "border-primary mr-2 flex h-4 w-4 items-center justify-center rounded-sm border",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "opacity-50 [&_svg]:invisible",
                      )}
                    >
                      <Icon
                        name="Check"
                        className={cn(
                          "h-4 w-4",
                          isSelected && "stroke-primary-foreground",
                        )}
                      />
                    </div>
                    {renderOption(option)}
                    {/* {option.icon && (
                      <option.icon className="text-muted-foreground mr-2 h-4 w-4" />
                    )}
                    <span>{option.label}</span> */}
                  </CommandItem>
                );
              })}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup>
              <div className="flex items-center justify-between">
                {selectedValues.length > 0 && (
                  <>
                    <CommandItem
                      onSelect={handleClear}
                      className="flex-1 cursor-pointer justify-center"
                    >
                      Clear
                    </CommandItem>
                    <Separator
                      orientation="vertical"
                      className="flex h-full min-h-6"
                    />
                  </>
                )}
                <CommandItem
                  onSelect={() => setIsPopoverOpen(false)}
                  className="max-w-full flex-1 cursor-pointer justify-center"
                >
                  Close
                </CommandItem>
              </div>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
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
