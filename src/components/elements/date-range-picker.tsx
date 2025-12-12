"use client";

import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { parseAsString, useQueryStates } from "nuqs";
import * as React from "react";
import type { DateRange } from "react-day-picker";
import {
  startOfWeek,
  endOfWeek,
  subDays,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  startOfDay,
  endOfDay,
} from "date-fns";
import { toDate, formatInTimeZone } from "date-fns-tz";
import { cva, VariantProps } from "class-variance-authority";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const multiSelectVariants = cva(
  "flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium text-foreground ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground text-background",
        link: " underline-offset-4 hover:underline text-background",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

interface DateRangePickerProps
  extends React.ComponentPropsWithoutRef<typeof PopoverContent>,
    VariantProps<typeof multiSelectVariants> {
  /**
   * The selected date range.
   * @default undefined
   * @type DateRange
   * @example { from: new Date(), to: new Date() }
   */
  defaultDateRange?: DateRange;

  /**
   * The placeholder text of the calendar trigger button.
   * @default "Pick a date"
   * @type string | undefined
   */
  placeholder?: string;

  /**
   * The variant of the calendar trigger button.
   * @default "outline"
   * @type "default" | "outline" | "secondary" | "ghost"
   */
  triggerVariant?: Exclude<ButtonProps["variant"], "destructive" | "link">;

  /**
   * The size of the calendar trigger button.
   * @default "default"
   * @type "default" | "sm" | "lg"
   */
  triggerSize?: Exclude<ButtonProps["size"], "icon">;

  /**
   * The class name of the calendar trigger button.
   * @default undefined
   * @type string
   */
  triggerClassName?: string;

  /**
   * Controls whether query states are updated client-side only (default: true).
   * Setting to `false` triggers a network request to update the querystring.
   * @default true
   */
  shallow?: boolean;

  /**
   * Close popover on date selection
   * @default false
   */
  closeOnSelect?: boolean;

  /**
   * Number of months to show
   * @default 2
   */
  numberOfMonths?: 1 | 2;

  /**
   * Years range for year selector
   * @default 10
   */
  yearsRange?: number;

  /**
   * Unique identifier for the component
   * @default "date-range-picker"
   */
  id?: string;

  /**
   * Show reset button when date is selected
   * @default true
   */
  showResetButton?: boolean;
}

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>;

export function DateRangePicker({
  defaultDateRange,
  placeholder = "Select a date",
  triggerVariant = "outline",
  triggerSize = "default",
  triggerClassName,
  shallow = true,
  closeOnSelect = false,
  numberOfMonths = 2,
  yearsRange = 10,
  id = "date-range-picker",
  showResetButton = true,
  className,
  variant,
  ...props
}: DateRangePickerProps) {
  const [dateParams, setDateParams] = useQueryStates(
    {
      from: parseAsString.withDefault(
        defaultDateRange?.from?.toISOString() ?? "",
      ),
      to: parseAsString.withDefault(defaultDateRange?.to?.toISOString() ?? ""),
    },
    {
      clearOnDefault: true,
      shallow,
    },
  );

  const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);
  const [selectedRange, setSelectedRange] = React.useState<string | null>(
    numberOfMonths === 2 ? "This Year" : "Today",
  );
  const [highlightedPart, setHighlightedPart] = React.useState<string | null>(
    null,
  );

  const date = React.useMemo(() => {
    function parseDate(dateString: string | null) {
      if (!dateString) return undefined;
      const parsedDate = new Date(dateString);
      return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
    }

    return {
      from: parseDate(dateParams.from) ?? defaultDateRange?.from,
      to: parseDate(dateParams.to) ?? defaultDateRange?.to,
    };
  }, [dateParams, defaultDateRange]);

  const [monthFrom, setMonthFrom] = React.useState<Date | undefined>(
    date?.from,
  );
  const [yearFrom, setYearFrom] = React.useState<number | undefined>(
    date?.from?.getFullYear(),
  );
  const [monthTo, setMonthTo] = React.useState<Date | undefined>(
    numberOfMonths === 2 ? date?.to : date?.from,
  );
  const [yearTo, setYearTo] = React.useState<number | undefined>(
    numberOfMonths === 2 ? date?.to?.getFullYear() : date?.from?.getFullYear(),
  );

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const handleClose = () => setIsPopoverOpen(false);
  const handleTogglePopover = () => setIsPopoverOpen((prev) => !prev);

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    void setDateParams({
      from: "",
      to: "",
    });
    setSelectedRange(null);
    setMonthFrom(undefined);
    setYearFrom(undefined);
    setMonthTo(undefined);
    setYearTo(undefined);
  };

  const selectDateRange = (from: Date, to: Date, range: string) => {
    const startDate = startOfDay(toDate(from, { timeZone }));
    const endDate =
      numberOfMonths === 2 ? endOfDay(toDate(to, { timeZone })) : startDate;

    void setDateParams({
      from: startDate.toISOString(),
      to: endDate.toISOString(),
    });

    setSelectedRange(range);
    setMonthFrom(from);
    setYearFrom(from.getFullYear());
    setMonthTo(to);
    setYearTo(to.getFullYear());
    closeOnSelect && setIsPopoverOpen(false);
  };

  const handleDateSelect = (range: DateRange | undefined) => {
    if (range) {
      let from = startOfDay(toDate(range.from as Date, { timeZone }));
      let to = range.to ? endOfDay(toDate(range.to, { timeZone })) : from;

      if (numberOfMonths === 1) {
        if (range.from !== date.from) {
          to = from;
        } else {
          from = startOfDay(toDate(range.to as Date, { timeZone }));
        }
      }

      void setDateParams({
        from: from.toISOString(),
        to: to.toISOString(),
      });

      setMonthFrom(from);
      setYearFrom(from.getFullYear());
      setMonthTo(to);
      setYearTo(to.getFullYear());
    }
    setSelectedRange(null);
  };

  const handleMonthChange = (newMonthIndex: number, part: string) => {
    setSelectedRange(null);
    if (part === "from") {
      if (yearFrom !== undefined) {
        if (newMonthIndex < 0 || newMonthIndex > 11) return;
        const newMonth = new Date(yearFrom, newMonthIndex, 1);
        const from =
          numberOfMonths === 2
            ? startOfMonth(toDate(newMonth, { timeZone }))
            : date?.from
              ? new Date(
                  date.from.getFullYear(),
                  newMonth.getMonth(),
                  date.from.getDate(),
                )
              : newMonth;
        const to =
          numberOfMonths === 2
            ? date.to
              ? endOfDay(toDate(date.to, { timeZone }))
              : endOfMonth(toDate(newMonth, { timeZone }))
            : from;
        if (from <= to) {
          void setDateParams({
            from: from.toISOString(),
            to: to.toISOString(),
          });
          setMonthFrom(newMonth);
          setMonthTo(date.to);
        }
      }
    } else {
      if (yearTo !== undefined) {
        if (newMonthIndex < 0 || newMonthIndex > 11) return;
        const newMonth = new Date(yearTo, newMonthIndex, 1);
        const from = date.from
          ? startOfDay(toDate(date.from, { timeZone }))
          : startOfMonth(toDate(newMonth, { timeZone }));
        const to =
          numberOfMonths === 2
            ? endOfMonth(toDate(newMonth, { timeZone }))
            : from;
        if (from <= to) {
          void setDateParams({
            from: from.toISOString(),
            to: to.toISOString(),
          });
          setMonthTo(newMonth);
          setMonthFrom(date.from);
        }
      }
    }
  };

  const handleYearChange = (newYear: number, part: string) => {
    setSelectedRange(null);
    if (part === "from") {
      if (years.includes(newYear)) {
        const newMonth = monthFrom
          ? new Date(newYear, monthFrom.getMonth(), 1)
          : new Date(newYear, 0, 1);
        const from =
          numberOfMonths === 2
            ? startOfMonth(toDate(newMonth, { timeZone }))
            : date.from
              ? new Date(newYear, newMonth.getMonth(), date.from.getDate())
              : newMonth;
        const to =
          numberOfMonths === 2
            ? date.to
              ? endOfDay(toDate(date.to, { timeZone }))
              : endOfMonth(toDate(newMonth, { timeZone }))
            : from;
        if (from <= to) {
          void setDateParams({
            from: from.toISOString(),
            to: to.toISOString(),
          });
          setYearFrom(newYear);
          setMonthFrom(newMonth);
          setYearTo(date.to?.getFullYear());
          setMonthTo(date.to);
        }
      }
    } else {
      if (years.includes(newYear)) {
        const newMonth = monthTo
          ? new Date(newYear, monthTo.getMonth(), 1)
          : new Date(newYear, 0, 1);
        const from = date.from
          ? startOfDay(toDate(date.from, { timeZone }))
          : startOfMonth(toDate(newMonth, { timeZone }));
        const to =
          numberOfMonths === 2
            ? endOfMonth(toDate(newMonth, { timeZone }))
            : from;
        if (from <= to) {
          void setDateParams({
            from: from.toISOString(),
            to: to.toISOString(),
          });
          setYearTo(newYear);
          setMonthTo(newMonth);
          setYearFrom(date.from?.getFullYear());
          setMonthFrom(date.from);
        }
      }
    }
  };

  const today = new Date();
  const years = Array.from(
    { length: yearsRange + 1 },
    (_, i) => today.getFullYear() - yearsRange / 2 + i,
  );

  const dateRanges = [
    { label: "Today", start: today, end: today },
    { label: "Yesterday", start: subDays(today, 1), end: subDays(today, 1) },
    {
      label: "This Week",
      start: startOfWeek(today, { weekStartsOn: 1 }),
      end: endOfWeek(today, { weekStartsOn: 1 }),
    },
    {
      label: "Last Week",
      start: subDays(startOfWeek(today, { weekStartsOn: 1 }), 7),
      end: subDays(endOfWeek(today, { weekStartsOn: 1 }), 7),
    },
    { label: "Last 7 Days", start: subDays(today, 6), end: today },
    {
      label: "This Month",
      start: startOfMonth(today),
      end: endOfMonth(today),
    },
    {
      label: "Last Month",
      start: startOfMonth(subDays(today, today.getDate())),
      end: endOfMonth(subDays(today, today.getDate())),
    },
    { label: "This Year", start: startOfYear(today), end: endOfYear(today) },
    {
      label: "Last Year",
      start: startOfYear(subDays(today, 365)),
      end: endOfYear(subDays(today, 365)),
    },
  ];

  const handleMouseOver = (part: string) => {
    setHighlightedPart(part);
  };

  const handleMouseLeave = () => {
    setHighlightedPart(null);
  };

  const handleWheel = (event: React.WheelEvent, part: string) => {
    event.preventDefault();
    setSelectedRange(null);
    if (highlightedPart === "firstDay") {
      const newDate = new Date(date.from as Date);
      const increment = event.deltaY > 0 ? -1 : 1;
      newDate.setDate(newDate.getDate() + increment);
      if (newDate <= (date.to as Date)) {
        const to = numberOfMonths === 2 ? new Date(date.to as Date) : newDate;
        void setDateParams({
          from: newDate.toISOString(),
          to: to.toISOString(),
        });
        setMonthFrom(newDate);
      } else if (newDate > (date.to as Date) && numberOfMonths === 1) {
        void setDateParams({
          from: newDate.toISOString(),
          to: newDate.toISOString(),
        });
        setMonthFrom(newDate);
      }
    } else if (highlightedPart === "firstMonth") {
      const currentMonth = monthFrom ? monthFrom.getMonth() : 0;
      const newMonthIndex = currentMonth + (event.deltaY > 0 ? -1 : 1);
      handleMonthChange(newMonthIndex, "from");
    } else if (highlightedPart === "firstYear" && yearFrom !== undefined) {
      const newYear = yearFrom + (event.deltaY > 0 ? -1 : 1);
      handleYearChange(newYear, "from");
    } else if (highlightedPart === "secondDay") {
      const newDate = new Date(date.to as Date);
      const increment = event.deltaY > 0 ? -1 : 1;
      newDate.setDate(newDate.getDate() + increment);
      if (newDate >= (date.from as Date)) {
        void setDateParams({
          from: (date.from as Date).toISOString(),
          to: newDate.toISOString(),
        });
        setMonthTo(newDate);
      }
    } else if (highlightedPart === "secondMonth") {
      const currentMonth = monthTo ? monthTo.getMonth() : 0;
      const newMonthIndex = currentMonth + (event.deltaY > 0 ? -1 : 1);
      handleMonthChange(newMonthIndex, "to");
    } else if (highlightedPart === "secondYear" && yearTo !== undefined) {
      const newYear = yearTo + (event.deltaY > 0 ? -1 : 1);
      handleYearChange(newYear, "to");
    }
  };

  React.useEffect(() => {
    const firstDayElement = document.getElementById(`firstDay-${id}`);
    const firstMonthElement = document.getElementById(`firstMonth-${id}`);
    const firstYearElement = document.getElementById(`firstYear-${id}`);
    const secondDayElement = document.getElementById(`secondDay-${id}`);
    const secondMonthElement = document.getElementById(`secondMonth-${id}`);
    const secondYearElement = document.getElementById(`secondYear-${id}`);

    const elements = [
      firstDayElement,
      firstMonthElement,
      firstYearElement,
      secondDayElement,
      secondMonthElement,
      secondYearElement,
    ];

    const addPassiveEventListener = (element: HTMLElement | null) => {
      if (element) {
        element.addEventListener(
          "wheel",
          handleWheel as unknown as EventListener,
          {
            passive: false,
          },
        );
      }
    };

    elements.forEach(addPassiveEventListener);

    return () => {
      elements.forEach((element) => {
        if (element) {
          element.removeEventListener(
            "wheel",
            handleWheel as unknown as EventListener,
          );
        }
      });
    };
  }, [highlightedPart, date]);

  const formatWithTz = (date: Date, fmt: string) =>
    formatInTimeZone(date, timeZone, fmt);

  const hasSelectedDate = date?.from || date?.to;

  return (
    <>
      <style>
        {`
          .date-part {
            touch-action: none;
          }
        `}
      </style>
      <div className="grid gap-2">
        <div className="relative">
          <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
            <PopoverTrigger asChild>
              <Button
                variant={triggerVariant}
                size={triggerSize}
                className={cn(
                  "w-full justify-start gap-2 truncate text-left font-normal",
                  !date && "text-muted-foreground",
                  showResetButton && hasSelectedDate && "pr-10",
                  triggerClassName,
                )}
                onClick={handleTogglePopover}
                suppressHydrationWarning
              >
                <CalendarIcon className="size-4" />
                <span>
                  {date?.from ? (
                    date.to ? (
                      <>
                        <span
                          id={`firstDay-${id}`}
                          className={cn(
                            "date-part",
                            highlightedPart === "firstDay" &&
                              "font-bold underline",
                          )}
                          onMouseOver={() => handleMouseOver("firstDay")}
                          onMouseLeave={handleMouseLeave}
                        >
                          {formatWithTz(date.from, "dd")}
                        </span>{" "}
                        <span
                          id={`firstMonth-${id}`}
                          className={cn(
                            "date-part",
                            highlightedPart === "firstMonth" &&
                              "font-bold underline",
                          )}
                          onMouseOver={() => handleMouseOver("firstMonth")}
                          onMouseLeave={handleMouseLeave}
                        >
                          {formatWithTz(date.from, "LLL")}
                        </span>
                        ,{" "}
                        <span
                          id={`firstYear-${id}`}
                          className={cn(
                            "date-part",
                            highlightedPart === "firstYear" &&
                              "font-bold underline",
                          )}
                          onMouseOver={() => handleMouseOver("firstYear")}
                          onMouseLeave={handleMouseLeave}
                        >
                          {formatWithTz(date.from, "y")}
                        </span>
                        {numberOfMonths === 2 && (
                          <>
                            {" - "}
                            <span
                              id={`secondDay-${id}`}
                              className={cn(
                                "date-part",
                                highlightedPart === "secondDay" &&
                                  "font-bold underline",
                              )}
                              onMouseOver={() => handleMouseOver("secondDay")}
                              onMouseLeave={handleMouseLeave}
                            >
                              {formatWithTz(date.to, "dd")}
                            </span>{" "}
                            <span
                              id={`secondMonth-${id}`}
                              className={cn(
                                "date-part",
                                highlightedPart === "secondMonth" &&
                                  "font-bold underline",
                              )}
                              onMouseOver={() => handleMouseOver("secondMonth")}
                              onMouseLeave={handleMouseLeave}
                            >
                              {formatWithTz(date.to, "LLL")}
                            </span>
                            ,{" "}
                            <span
                              id={`secondYear-${id}`}
                              className={cn(
                                "date-part",
                                highlightedPart === "secondYear" &&
                                  "font-bold underline",
                              )}
                              onMouseOver={() => handleMouseOver("secondYear")}
                              onMouseLeave={handleMouseLeave}
                            >
                              {formatWithTz(date.to, "y")}
                            </span>
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        <span
                          id={`day-${id}`}
                          className={cn(
                            "date-part",
                            highlightedPart === "day" && "font-bold underline",
                          )}
                          onMouseOver={() => handleMouseOver("day")}
                          onMouseLeave={handleMouseLeave}
                        >
                          {formatWithTz(date.from, "dd")}
                        </span>{" "}
                        <span
                          id={`month-${id}`}
                          className={cn(
                            "date-part",
                            highlightedPart === "month" &&
                              "font-bold underline",
                          )}
                          onMouseOver={() => handleMouseOver("month")}
                          onMouseLeave={handleMouseLeave}
                        >
                          {formatWithTz(date.from, "LLL")}
                        </span>
                        ,{" "}
                        <span
                          id={`year-${id}`}
                          className={cn(
                            "date-part",
                            highlightedPart === "year" && "font-bold underline",
                          )}
                          onMouseOver={() => handleMouseOver("year")}
                          onMouseLeave={handleMouseLeave}
                        >
                          {formatWithTz(date.from, "y")}
                        </span>
                      </>
                    )
                  ) : (
                    <span>{placeholder}</span>
                  )}
                </span>
              </Button>
            </PopoverTrigger>
            {isPopoverOpen && (
              <PopoverContent
                className={cn("w-auto p-0", className)}
                align="start"
                avoidCollisions={false}
                onInteractOutside={handleClose}
                onEscapeKeyDown={handleClose}
                style={{
                  maxHeight: "var(--radix-popover-content-available-height)",
                  overflowY: "auto",
                }}
                {...props}
              >
                <div className="flex">
                  {numberOfMonths === 2 && (
                    <div className="border-foreground/10 flex flex-col gap-1 border-r pr-4 text-left">
                      {dateRanges.map(({ label, start, end }) => (
                        <Button
                          key={label}
                          variant="ghost"
                          size="default"
                          className={cn(
                            "hover:bg-primary/90 hover:text-background justify-start",
                            selectedRange === label &&
                              "bg-primary text-background hover:bg-primary/90 hover:text-background",
                          )}
                          onClick={() => {
                            selectDateRange(start, end, label);
                            setMonthFrom(start);
                            setYearFrom(start.getFullYear());
                            setMonthTo(end);
                            setYearTo(end.getFullYear());
                          }}
                        >
                          {label}
                        </Button>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-col">
                    <div className="flex items-center gap-4">
                      <div className="ml-3 flex gap-2">
                        <Select
                          onValueChange={(value) => {
                            handleMonthChange(months.indexOf(value), "from");
                            setSelectedRange(null);
                          }}
                          value={
                            monthFrom ? months[monthFrom.getMonth()] : undefined
                          }
                        >
                          <SelectTrigger className="hover:bg-accent hover:text-accent-foreground w-[122px] font-medium focus:ring-0 focus:ring-offset-0">
                            <SelectValue placeholder="Month" />
                          </SelectTrigger>
                          <SelectContent>
                            {months.map((month, idx) => (
                              <SelectItem key={idx} value={month}>
                                {month}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Select
                          onValueChange={(value) => {
                            handleYearChange(Number(value), "from");
                            setSelectedRange(null);
                          }}
                          value={yearFrom ? yearFrom.toString() : undefined}
                        >
                          <SelectTrigger className="hover:bg-accent hover:text-accent-foreground w-[122px] font-medium focus:ring-0 focus:ring-offset-0">
                            <SelectValue placeholder="Year" />
                          </SelectTrigger>
                          <SelectContent>
                            {years.map((year, idx) => (
                              <SelectItem key={idx} value={year.toString()}>
                                {year}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {numberOfMonths === 2 && (
                        <div className="flex gap-2">
                          <Select
                            onValueChange={(value) => {
                              handleMonthChange(months.indexOf(value), "to");
                              setSelectedRange(null);
                            }}
                            value={
                              monthTo ? months[monthTo.getMonth()] : undefined
                            }
                          >
                            <SelectTrigger className="hover:bg-accent hover:text-accent-foreground w-[122px] font-medium focus:ring-0 focus:ring-offset-0">
                              <SelectValue placeholder="Month" />
                            </SelectTrigger>
                            <SelectContent>
                              {months.map((month, idx) => (
                                <SelectItem key={idx} value={month}>
                                  {month}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Select
                            onValueChange={(value) => {
                              handleYearChange(Number(value), "to");
                              setSelectedRange(null);
                            }}
                            value={yearTo ? yearTo.toString() : undefined}
                          >
                            <SelectTrigger className="hover:bg-accent hover:text-accent-foreground w-[122px] font-medium focus:ring-0 focus:ring-offset-0">
                              <SelectValue placeholder="Year" />
                            </SelectTrigger>
                            <SelectContent>
                              {years.map((year, idx) => (
                                <SelectItem key={idx} value={year.toString()}>
                                  {year}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                    <div className="flex">
                      <Calendar
                        mode="range"
                        defaultMonth={monthFrom}
                        month={monthFrom}
                        onMonthChange={setMonthFrom}
                        selected={date}
                        onSelect={handleDateSelect}
                        numberOfMonths={numberOfMonths}
                        showOutsideDays={false}
                        className={className}
                      />
                    </div>
                  </div>
                </div>
              </PopoverContent>
            )}
          </Popover>
          {/* Reset Button */}
          {showResetButton && hasSelectedDate && (
            <Button
              variant="ghost"
              size="sm"
              className="left hover:bg-destructive hover:text-destructive-foreground ml-2 p-1"
              onClick={handleReset}
              title="Clear date selection"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
