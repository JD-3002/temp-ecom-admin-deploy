import { cn } from "@/lib/utils";
import * as React from "react";

export type OptionValue = string | number | boolean;

export type OptionObject = {
  value: OptionValue | undefined;
  label: string;
  disabled?: boolean;
};

export type OptionType = OptionValue | OptionObject;

export interface FormRadioButtonProps<T extends OptionType>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "value"> {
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
  getOptionValue: (option: T) => OptionValue;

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
   * @type {(value: OptionValue) => void}
   * @returns void
   * @required
   */
  onChange: (value: OptionValue) => void;

  /**
   * Whether to include margin in the highlighter calculation
   *
   * @memberof FormInputRadioButtonProps
   * @type {boolean}
   * @default false
   */
  highlighterIncludeMargin?: boolean;

  /**
   * Custom class name for the highlighter
   *
   * @memberof FormInputRadioButtonProps
   * @type {string}
   */
  highlighterClassName?: string;

  /**
   * Custom style for the highlighter
   * @type {React.CSSProperties}
   * @memberof FormInputRadioButtonProps
   * @default {}
   * @example
   * ```tsx
   * <FormRadioButton
   *  options={[
   *   { label: "All", value: "" },
   *   { label: "Active", value: "1" },
   *   { label: "Inactive", value: "0" },
   *  ]}
   *  getOptionValue={(option) => option.value}
   *  getDisplayValue={(option) => option.value}
   *  renderOption={(option) => option.label}
   *  value={selectedValue}
   *  onChange={setSelectedValue}
   *  highlighterStyle={{
   *    backgroundColor: "blue",
   *    borderRadius: "50%",
   *  }}
   * />
   * ```
   */
  highlighterStyle?: React.CSSProperties;

  /**
   * Custom class name for the radio buttons
   *
   * @memberof FormInputRadioButtonProps
   * @type {string}
   */
  radioClassName?: string;

  ref?: React.Ref<HTMLDivElement>;
}

export function FormRadioButton<T extends OptionType>({
  ref,
  options,
  renderOption,
  getOptionValue,
  getDisplayValue,
  value,
  onChange,
  highlighterStyle: customHighlighterStyle,
  highlighterIncludeMargin = false,
  highlighterClassName,
  radioClassName,
  ...props
}: FormRadioButtonProps<T>) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const radioRef = React.useRef<(HTMLDivElement | null)[]>([]);

  React.useImperativeHandle(ref, () => containerRef.current!);

  const [selectedValue, setSelectedValue] = React.useState(value);
  const [activeIndex, setActiveIndex] = React.useState<number>(() => {
    if (value === undefined) return 0;

    const index = options.findIndex(
      (option) => getOptionValue(option) === value,
    );
    if (index === -1) {
      console.warn(
        `No option found for value "${value}". Defaulting to first option.`,
      );
      return 0;
    }
    return index;
  });
  const [highlighterStyle, setHighlighterStyle] = React.useState({
    height: 0,
    width: 0,
    transform: "translate(0, 0)",
  });

  const updateToggle = React.useCallback(() => {
    const selectedElement = radioRef.current[activeIndex];
    const container = containerRef.current;

    if (selectedElement && container) {
      const containerRect = container.getBoundingClientRect();
      const selectedRect = selectedElement.getBoundingClientRect();

      const containerStyle = window.getComputedStyle(container);
      const selectedStyle = window.getComputedStyle(selectedElement);

      const containerPadding = {
        left: parseFloat(containerStyle.paddingLeft),
        top: parseFloat(containerStyle.paddingTop),
      };
      const containerBorder = {
        left: parseFloat(containerStyle.borderLeftWidth),
        top: parseFloat(containerStyle.borderTopWidth),
      };
      const selectedMargin = {
        left: parseFloat(selectedStyle.marginLeft),
        right: parseFloat(selectedStyle.marginRight),
        top: parseFloat(selectedStyle.marginTop),
        bottom: parseFloat(selectedStyle.marginBottom),
      };

      const translateX =
        selectedRect.left -
        containerRect.left -
        containerPadding.left -
        containerBorder.left -
        (highlighterIncludeMargin ? selectedMargin.left : 0);

      const translateY =
        selectedRect.top -
        containerRect.top -
        containerPadding.top -
        containerBorder.top -
        selectedMargin.top;

      setHighlighterStyle({
        height: selectedRect.height,
        width:
          selectedRect.width +
          (highlighterIncludeMargin
            ? selectedMargin.left + selectedMargin.right
            : 0),
        transform: `translate(${translateX}px, ${translateY}px)`,
      });
    }
  }, [activeIndex, highlighterIncludeMargin]);

  const handleChange = React.useCallback(
    (currentValue: string, index: number) => {
      const newValue = currentValue === selectedValue ? "" : currentValue;
      setSelectedValue(newValue as string);
      setActiveIndex(index);
      onChange(newValue as string);
    },
    [selectedValue, onChange],
  );

  React.useEffect(() => {
    updateToggle();
  }, [updateToggle]);

  React.useEffect(() => {
    const resizeObserver = new ResizeObserver(updateToggle);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, [updateToggle]);

  React.useEffect(() => {
    const newIndex = options.findIndex(
      (option) => getOptionValue(option) === value,
    );
    if (newIndex !== -1 && newIndex !== activeIndex) {
      setActiveIndex(newIndex);
    }
  }, [value, options, activeIndex, getOptionValue]);

  return (
    <div
      role="radiogroup"
      aria-label="radio-group"
      ref={containerRef}
      onKeyDown={(e) => {
        props.onKeyDown?.(e);
        if (!e.defaultPrevented) {
          switch (e.key) {
            case "ArrowDown":
            case "ArrowRight":
              e.preventDefault();
              const nextIndex = (activeIndex + 1) % options.length;
              const option = options[nextIndex];
              handleChange(getOptionValue(option) as string, nextIndex);
              break;
            case "ArrowUp":
            case "ArrowLeft":
              e.preventDefault();
              const prevIndex =
                (activeIndex - 1 + options.length) % options.length;
              const prevOption = options[prevIndex];
              handleChange(getOptionValue(prevOption) as string, prevIndex);
              break;
            default:
              break;
          }
        }
      }}
      {...props}
    >
      <div
        className={cn(
          "absolute transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
          highlighterClassName,
        )}
        style={{
          ...highlighterStyle,
          ...customHighlighterStyle,
        }}
        aria-hidden="true"
        data-highlighter
      />
      {options.map((option, index) => {
        const isSelected = getOptionValue(option) === selectedValue;
        return (
          <div
            key={index}
            ref={(el: HTMLDivElement) => {
              radioRef.current[index] = el;
            }}
            role="radio"
            aria-checked={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() =>
              handleChange(getOptionValue(option) as string, index)
            }
            className={cn(radioClassName)}
            {...(isSelected ? { "data-checked": true } : {})}
            // {...(option.disabled
            //   ? { 'aria-disabled': true, 'data-disabled': true }
            //   : {})}
            aria-label={`${getDisplayValue(option)} option`}
          >
            {renderOption(option)}
          </div>
        );
      })}
      <div
        aria-live="polite"
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          padding: 0,
          margin: "-1px",
          overflow: "hidden",
          clip: "rect(0, 0, 0, 0)",
          whiteSpace: "nowrap",
          borderWidth: 0,
        }}
      >
        {/* {memoizedOptions[activeIndex]?.label} selected */}
        {getDisplayValue(options[activeIndex])} selected
      </div>
    </div>
  );
}
