import * as React from "react";

import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { OptionType, OptionValue } from "../radio/components/form-radio-button";
import { FormLabel } from "@/components/ui/form";

export interface FormCheckboxDefaultProps<T extends OptionType>
  extends Omit<
    React.ComponentPropsWithoutRef<typeof Checkbox>,
    "onChange" | "value"
  > {
  /**
   * List of options to be rendered as radio buttons
   *
   * @memberof FormInputRadioButtonProps
   * @type {T[] | Promise<T[]>}
   * @default []
   * @required
   */
  options: T[] | Promise<T[]>;

  /**
   * Render function to render each option as a radio button
   *
   * @memberof FormInputRadioButtonProps
   * @param option - The option to render
   * @returns The rendered option
   * @required
   */
  renderOption: (option: T) => React.ReactNode;

  /**
   * Function to get the value of the option
   *
   * @memberof FormInputRadioButtonProps
   * @param option - The option to get the value of
   * @returns The value of the option
   * @required
   */
  getOptionValue: (option: T) => string;

  /**
   * Function to get the display value of the option
   *
   * @memberof FormInputRadioButtonProps
   * @param option - The option to get the display value of option
   * @returns The display value of the option
   * @required
   */
  getDisplayValue?: (option: T) => React.ReactNode;

  /**
   * Disable the entire radio group
   *
   * @memberof FormInputRadioButtonProps
   * @type {boolean}
   * @default false
   */
  disabled?: boolean;

  /**
   * Disable options based on the current value
   *
   * @memberof FormInputRadioButtonProps
   * @type {(option: T[]) => void}
   * @default undefined
   */
  disabledOptions?: T[];

  /**
   * Currently selected value
   *
   * @memberof FormInputRadioButtonProps
   * @type {OptionValue}
   * @default ""
   * @required
   */
  value: OptionValue[];

  /**
   * Callback when selection changes
   *
   * @memberof FormInputRadioButtonProps
   * @param value - The new value
   * @type {(value: string) => void}
   * @returns void
   * @required
   */
  onChange: (value: OptionValue[]) => void;

  /**
   * Custom class name for the checkbox container
   *
   * @memberof FormInputRadioButtonProps
   * @type {string}
   */
  containerClassName?: string;

  /**
   * Custom class name for the checkbox group
   *
   * @memberof FormInputRadioButtonProps
   * @type {string}
   */
  className?: string;

  /**
   * Custom class name for the checkbox
   *
   * @memberof FormInputRadioButtonProps
   * @type {string}
   */
  checkboxClassName?: string;

  /**
   * Custom class name for the label
   *
   * @memberof FormInputRadioButtonProps
   * @type {string}
   */
  labelClassName?: string;
}

type FormCheckboxProps<T extends OptionType> = FormCheckboxDefaultProps<T>;

export function FormCheckbox<T extends OptionType>({
  options,
  renderOption,
  getOptionValue,
  getDisplayValue,
  disabled,
  disabledOptions = [],
  value,
  onChange,
  containerClassName,
  className,
  checkboxClassName,
  labelClassName,
  ...props
}: FormCheckboxProps<T>) {
  const [resolvedOptions, setResolvedOptions] = React.useState<T[]>([]);

  const isOptionDisabled = (option: T) => {
    const optionValue = getOptionValue(option);
    if (disabledOptions.includes(optionValue as T)) {
      return true;
    }
    return false;
  };

  React.useEffect(() => {
    const resolveOptions = async () => {
      const opts = await Promise.resolve(options);
      setResolvedOptions(opts);
    };
    resolveOptions();
  }, [options]);

  return (
    <div
      className={containerClassName}
      aria-disabled={disabled}
      aria-label="checkbox"
    >
      {resolvedOptions.map((option) => {
        const isChecked = value?.includes(getOptionValue(option));
        return (
          <div
            key={getOptionValue(option)}
            className={cn(
              "flex flex-row items-start space-y-0 space-x-3",
              className,
            )}
          >
            <Checkbox
              defaultChecked={isChecked}
              onCheckedChange={(checkedValue) => {
                return checkedValue
                  ? onChange([...value, getOptionValue(option)])
                  : onChange(
                      value.filter((val) => val !== getOptionValue(option)),
                    );
              }}
              disabled={isOptionDisabled(option)}
              className={cn(checkboxClassName)}
              data-label={getDisplayValue ? getDisplayValue(option) : ""}
              {...(isChecked ? { "data-checked": true } : {})}
              {...(isOptionDisabled(option)
                ? { "data-disabled": true, "aria-disabled": true }
                : {})}
              {...props}
            />
            <FormLabel htmlFor={props.id} className={cn(labelClassName)}>
              {renderOption(option)}
            </FormLabel>
          </div>
        );
      })}
    </div>
  );
}
