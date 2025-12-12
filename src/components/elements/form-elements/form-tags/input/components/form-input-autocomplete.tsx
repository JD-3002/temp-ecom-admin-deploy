"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Icon } from "../../../../icon";
import { useBoolean } from "@/hooks/use-boolean";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";

export interface Option {
  label: React.ReactNode;
  value: string;
  icon?: (typeof Icon)["name"];
  disabled?: boolean;
}

export interface FormInputAutocompleteProps
  extends Omit<React.ComponentPropsWithoutRef<typeof Input>, "onChange"> {
  value?: string;
  onInputChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOptionSelect?: (value: string, selectedOption: Option) => void;
  options: Option[];
  creatable?: boolean;
  onCreate?: (newOption: Option) => void;
  onRemove?: () => void;
  asyncFilterFn?: (query: string) => Promise<Option[]>; // async filter function
  loadingLabel?: React.ReactNode;
  contentClassName?: string;
  triggerClassName?: string;
}

export function FormInputAutocomplete({
  value,
  onInputChange,
  onOptionSelect,
  options,
  creatable,
  onCreate,
  onRemove,
  asyncFilterFn,
  loadingLabel,
  contentClassName,
  triggerClassName,
  ...props
}: FormInputAutocompleteProps) {
  const inputRef = React.useRef<React.ComponentRef<"input">>(null);
  const contentRef = React.useRef<React.ComponentRef<"div">>(null);

  const focused = useBoolean(false);

  const [addedOption, setAddedOption] = React.useState<Option[]>([]);
  const [optionList, setOptionList] = React.useState(options);
  const [inputValue, setInputValue] = React.useState(
    !!value
      ? () => options.find((opt) => opt.value === value)?.value ?? ""
      : "",
  );
  const [focusedOption, setFocusedOption] = React.useState(-1);

  const [loading, setLoading] = React.useState(false);
  const debounce = useDebouncedCallback(async (value: string) => {
    if (asyncFilterFn) {
      const data = await asyncFilterFn(value);
      setOptionList(data);
      setLoading(false);
    }
  }, 250);

  const isCreatable = creatable || !!onCreate;

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!!onInputChange) {
      onInputChange(e);
    }
    setInputValue(e.currentTarget.value);
    if (!asyncFilterFn) {
      const filteredOptions = options.filter((opt) =>
        opt.value
          .toLocaleLowerCase()
          .includes(e.currentTarget.value.trim().toLocaleLowerCase()),
      );
      setOptionList(
        !isCreatable ? filteredOptions : [...filteredOptions, ...addedOption],
      );
    } else {
      setLoading(true);
      try {
        debounce(e.currentTarget.value);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    setFocusedOption(-1);
  };

  const handleSelect = (optionIndex: number) => {
    const selected = optionList[optionIndex];
    if (!!selected) {
      setFocusedOption(-1);
      setInputValue(selected.value);
      inputRef.current?.blur();
      onOptionSelect?.(selected.value, selected);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (!!props.onFocus) {
      props.onFocus(e);
    }
    inputRef.current?.select();
    focused.onTrue();
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (!!props.onBlur) {
      props.onBlur(e);
    }
    focused.onFalse();
    setFocusedOption(-1);
  };

  const scrollToOption = React.useCallback(
    (index: number) => {
      const popover = contentRef.current;
      const optionElement = popover?.querySelectorAll("li")[
        index
      ] as HTMLElement;
      if (optionElement && popover) {
        const { offsetTop, offsetHeight } = optionElement;
        const { scrollTop, clientHeight } = popover;

        if (offsetTop < scrollTop) {
          popover.scrollTop = offsetTop;
        } else if (offsetTop + offsetHeight > scrollTop + clientHeight) {
          popover.scrollTop = offsetTop + offsetHeight - clientHeight;
        }
      }
    },
    [contentRef],
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "Enter":
        e.preventDefault();
        if (
          isCreatable &&
          !!inputValue &&
          focusedOption === optionList.length
        ) {
          handleCreate();
        } else if (focusedOption >= 0) {
          const selectedOpt = optionList[focusedOption];
          if (selectedOpt && !selectedOpt.disabled) {
            handleSelect(focusedOption);
          }
        }
        break;
      case "Escape":
        e.preventDefault();
        focused.onFalse();
        setFocusedOption(-1);
        break;
      case "ArrowDown":
        e.preventDefault();
        setFocusedOption((currState) => {
          let nextIndex = -1;
          if (
            currState === optionList.length - 1 &&
            isCreatable &&
            !!inputValue.trim()
          ) {
            nextIndex = optionList.length;
          } else {
            nextIndex = currState < optionList.length - 1 ? currState + 1 : 0;
          }
          scrollToOption(nextIndex);
          return nextIndex;
        });
        break;
      case "ArrowUp":
        e.preventDefault();
        setFocusedOption((currState) => {
          const prevIndex =
            currState > 0 ? currState - 1 : optionList.length - 1;
          scrollToOption(prevIndex);
          return prevIndex;
        });
        break;
      default:
        break;
    }
  };

  const handleCreate = () => {
    const newOption = { label: inputValue, value: inputValue };
    if (!!onCreate) {
      const createdOpt: Option = onCreate(newOption) ?? newOption;
      setAddedOption((curr) => [...curr, createdOpt]);
      setOptionList((curr) => [...curr, createdOpt]);
    } else {
      setAddedOption((curr) => [...curr, newOption]);
      setOptionList((curr) => [...curr, newOption]);
    }
    inputRef.current?.blur();
  };

  const handleReset = () => {
    setInputValue("");
    setOptionList([...options, ...addedOption]);
    setFocusedOption(-1);
    onRemove?.();
    inputRef.current?.focus();
  };

  const canAdd =
    isCreatable && !!inputValue
      ? !optionList.some((opt) => opt.value === inputValue)
      : false;
  const notFound = !isCreatable && optionList.length === 0;

  return (
    <Popover open={focused.value}>
      <PopoverTrigger asChild>
        <div className={cn(triggerClassName, "group/input relative")}>
          <Input
            {...props}
            ref={inputRef}
            value={inputValue}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
            className={cn(props.className, "pr-8")}
          />
          <Button
            size={"icon"}
            variant={"ghost"}
            className={cn(
              "invisible absolute top-1/2 right-0 -translate-y-1/2 transform cursor-pointer text-gray-500 select-none group-hover/input:visible hover:bg-transparent hover:text-black",
              !inputValue && "hidden",
            )}
            onClick={handleReset}
          >
            <Icon name="X" />
          </Button>
        </div>
      </PopoverTrigger>
      <PopoverContent
        ref={contentRef}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
        }}
        className={cn(
          contentClassName,
          "flex max-h-[300px] w-[var(--radix-popper-anchor-width)] flex-col items-start overflow-y-auto p-0",
        )}
      >
        <ul className="w-full py-0.5">
          {!loading ? (
            <>
              {optionList.map((opt, index) => {
                const isFocused = index === focusedOption;
                const selected = value === opt.value;
                return (
                  <li
                    aria-label="button"
                    tabIndex={index + 1}
                    key={opt.value}
                    onClick={() => {
                      handleSelect(index);
                    }}
                    className={cn(
                      "hover:bg-accent w-full cursor-pointer rounded-none px-2 py-1.5 text-start",
                      isFocused && "ring-primary bg-accent ring-1",
                      selected && "bg-accent",
                      opt.disabled && "pointer-events-none opacity-50",
                    )}
                  >
                    {opt.label}
                  </li>
                );
              })}
              {canAdd && (
                <li
                  aria-label="button"
                  tabIndex={optionList.length + 1}
                  onClick={handleCreate}
                  className={cn(
                    "hover:bg-accent w-full cursor-pointer rounded-none px-2 py-1.5 text-start",
                    focusedOption === optionList.length &&
                      "ring-primary bg-accent ring-1",
                  )}
                >
                  Create &quot;{inputValue}&quot;
                </li>
              )}
              {notFound && (
                <li
                  aria-label="not found"
                  className="w-full rounded-none px-2 py-1.5 text-start"
                >
                  Not Found
                </li>
              )}
            </>
          ) : (
            <li
              aria-label="loading"
              className="w-full rounded-none px-2 py-1.5 text-center"
            >
              {loadingLabel}
            </li>
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
