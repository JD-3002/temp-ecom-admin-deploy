import * as React from "react";

import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  FormRadioButton,
  type OptionType,
  type FormRadioButtonProps,
  OptionValue,
} from "./components/form-radio-button";

export interface FormRadioDefaultProps<T extends OptionType>
  extends Omit<
    React.ComponentPropsWithoutRef<typeof RadioGroup>,
    "onChange" | "value"
  > {
  /**
   * List of options to be rendered as radio buttons
   *
   * @memberof FormInputRadioButtonProps
   * @type {T[]}
   * @default []
   * @required
   */
  options: T[];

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
  getDisplayValue: (option: T) => React.ReactNode;

  /**
   * Disable the entire radio group
   *
   * @memberof FormInputRadioButtonProps
   * @type {boolean}
   * @default false
   */
  disabled?: boolean;

  /**
   * Currently selected value
   *
   * @memberof FormInputRadioButtonProps
   * @type {OptionValue}
   * @default ""
   * @required
   */
  value: OptionValue;

  /**
   * Callback when selection changes
   *
   * @memberof FormInputRadioButtonProps
   * @param value - The new value
   * @type {(value: string) => void}
   * @returns void
   * @required
   */
  onChange: (value: OptionValue) => void;

  /**
   * Custom class name for the radio group container
   *
   * @memberof FormInputRadioButtonProps
   * @type {string}
   */
  parentClassName?: string;

  /**
   * Custom class name for the radio buttons
   *
   * @memberof FormInputRadioButtonProps
   * @type {string}
   */
  itemClassName?: string;

  /**
   * Custom class name for the radio group
   *
   * @memberof FormInputRadioButtonProps
   * @type {string}
   */
  radioClassName?: string;

  /**
   * Custom class name for the label
   *
   * @memberof FormInputRadioButtonProps
   * @type {string}
   */
  labelClassName?: string;
}

type FormRadioStyle = "button" | "default";

type FormRadioStyleOption = {
  radioStyle?: FormRadioStyle;
};

type FormRadioOptions<T extends OptionType> =
  | (FormRadioButtonProps<T> & {
      radioStyle?: "button";
    })
  | (FormRadioDefaultProps<T> & {
      radioStyle?: "default";
    });

type FormRadioProps<T extends OptionType> = FormRadioStyleOption &
  FormRadioOptions<T>;

export function FormRadio<T extends OptionType>({
  radioStyle = "default",
  ...props
}: FormRadioProps<T>) {
  const {
    options,
    renderOption,
    getOptionValue,
    getDisplayValue,
    disabled,
    value,
    onChange,
    className,
    itemClassName,
    radioClassName,
    labelClassName,
    ...rest
  } = props as FormRadioDefaultProps<T>;

  if (radioStyle === "button") {
    return <FormRadioButton<T> {...(props as FormRadioButtonProps<T>)} />;
  }

  return (
    <RadioGroup
      defaultValue={value?.toString()}
      onValueChange={(value) => {
        console.log(value);
        onChange(value);
      }}
      className={cn(className)}
      {...rest}
    >
      {options.map((option) => {
        return (
          <div
            key={getOptionValue(option)}
            className={cn("flex items-center space-x-2", radioClassName)}
          >
            <RadioGroupItem
              id={getOptionValue(option)}
              value={getOptionValue(option)}
              className={cn(itemClassName)}
              disabled={disabled}
            />
            <Label
              htmlFor={getOptionValue(option)}
              className={cn(labelClassName)}
              data-label={getDisplayValue(option)}
            >
              {renderOption(option)}
            </Label>
          </div>
        );
      })}
    </RadioGroup>
  );
}
