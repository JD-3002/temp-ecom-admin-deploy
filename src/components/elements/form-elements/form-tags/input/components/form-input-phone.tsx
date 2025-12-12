import * as React from "react";
import Image from "next/image";
import {
  parsePhoneNumberFromString,
  AsYouType,
  type CarrierCode,
  type CountryCallingCode,
  type E164Number,
  type NationalNumber,
  type CountryCode,
  type NumberType,
} from "libphonenumber-js";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { useStateHistory } from "@/hooks/use-state-history";
import { countries } from "../../../components/countries";
import { Icon } from "@/components/elements/icon";
import { FormInputOptions } from "../form-input";

export type Country = (typeof countries)[number];

export type PhoneData = {
  phoneNumber?: E164Number;
  countryCode?: CountryCode;
  countryCallingCode?: CountryCallingCode;
  carrierCode?: CarrierCode;
  nationalNumber?: NationalNumber;
  internationalNumber?: string;
  possibleCountries?: string;
  isValid?: boolean;
  isPossible?: boolean;
  uri?: string;
  type?: NumberType;
};

export interface FormInputPhoneProps
  extends Omit<React.ComponentPropsWithoutRef<"input">, "onChange">,
    Pick<FormInputOptions, "append"> {
  value?: string;
  defaultCountry?: CountryCode;
}

export function getPhoneData(phone: string): PhoneData {
  const asYouType = new AsYouType();
  asYouType.input(phone);
  const number = asYouType.getNumber();
  return {
    phoneNumber: number?.number,
    countryCode: number?.country,
    countryCallingCode: number?.countryCallingCode,
    carrierCode: number?.carrierCode,
    nationalNumber: number?.nationalNumber,
    internationalNumber: number?.formatInternational(),
    possibleCountries: number?.getPossibleCountries().join(", "),
    isValid: number?.isValid(),
    isPossible: number?.isPossible(),
    uri: number?.getURI(),
    type: number?.getType(),
  };
}

export function FormInputPhone({
  value: valueProp,
  defaultCountry = "IN",
  className,
  id,
  required = true,
  append,
  ...rest
}: FormInputPhoneProps) {
  const asYouType = new AsYouType();
  const inputRef = React.useRef<HTMLInputElement>(null);

  const [value, handlers, history] = useStateHistory(valueProp);

  if (value && value.length > 0) {
    defaultCountry =
      parsePhoneNumberFromString(value)?.getPossibleCountries()[0] ||
      defaultCountry;
  }

  const [openCommand, setOpenCommand] = React.useState(false);
  const [countryCode, setCountryCode] =
    React.useState<CountryCode>(defaultCountry);

  const selectedCountry = countries.find(
    (country) => country.iso2 === countryCode,
  );

  const initializeDefaultValue = () => {
    if (value) {
      return value;
    }

    return `+${selectedCountry?.phonecode}`;
  };

  const handleOnInput = (event: React.FormEvent<HTMLInputElement>) => {
    asYouType.reset();

    let value = event.currentTarget.value;
    if (!value.startsWith("+")) {
      value = `+${value}`;
    }

    const formattedValue = asYouType.input(value);
    const number = asYouType.getNumber();
    setCountryCode(number?.country || defaultCountry);
    event.currentTarget.value = formattedValue;
    handlers.set(formattedValue);
  };

  const handleOnPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    asYouType.reset();

    const clipboardData = event.clipboardData;

    if (clipboardData) {
      const pastedData = clipboardData.getData("text/plain");
      const formattedValue = asYouType.input(pastedData);
      const number = asYouType.getNumber();
      setCountryCode(number?.country || defaultCountry);
      event.currentTarget.value = formattedValue;
      handlers.set(formattedValue);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "z") {
      handlers.back();
      if (
        inputRef.current &&
        history.current > 0 &&
        history.history[history.current - 1] !== undefined
      ) {
        event.preventDefault();
        inputRef.current.value = history.history[history.current - 1] || "";
      }
    }
  };

  return (
    <div
      className={cn(
        "group border-input focus-within:ring-ring flex flex-wrap items-center rounded-md border focus-within:ring-1 focus-within:outline-none",
        className,
      )}
    >
      <Popover open={openCommand} onOpenChange={setOpenCommand} modal={true}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            role="combobox"
            aria-expanded={openCommand}
            className={cn(
              "flex h-full items-center rounded-none border-r px-3 text-sm",
              "w-max cursor-pointer items-center justify-between whitespace-nowrap",
              "hover:bg-transparent",
            )}
          >
            {selectedCountry?.name ? (
              <span className="relative top-0.5">{selectedCountry.emoji}</span>
            ) : (
              "Select country"
            )}
            <Icon
              name="ChevronsUpDown"
              className="ml-1 size-4 shrink-0 opacity-50"
            />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-max p-0" align="start">
          <Command>
            <CommandInput placeholder="Search country..." />
            <CommandList>
              <CommandEmpty>No country found.</CommandEmpty>
              <ScrollArea
                className={
                  "[&>[data-radix-scroll-area-viewport]]:max-h-[300px]"
                }
              >
                <CommandGroup>
                  {countries.map((country) => {
                    return (
                      <CommandItem
                        key={country.iso3}
                        value={`${country.name} (+${country.phonecode})`}
                        onSelect={() => {
                          if (inputRef.current) {
                            inputRef.current.value = `+${country.phonecode}`;
                            handlers.set(`+${country.phonecode}`);
                            inputRef.current.focus();
                          }
                          setCountryCode(country.iso2 as CountryCode);
                          setOpenCommand(false);
                        }}
                      >
                        <Icon
                          name="Check"
                          className={cn(
                            "mr-2 size-4",
                            countryCode === country.iso2
                              ? "opacity-100"
                              : "opacity-0",
                          )}
                        />
                        <Image
                          src={`/flags/${country.iso2.toLowerCase()}.svg`}
                          className="relative top-0.5 mr-2 h-3 w-4 object-cover"
                          aria-labelledby={country.name}
                          title={country.name}
                          alt={country.name}
                          width={16}
                          height={12}
                        />
                        {country.name}
                        <span className="text-gray-11 ml-1">
                          (+{country.phonecode})
                        </span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </ScrollArea>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <Input
        ref={inputRef}
        type="text"
        pattern="^(\+)?[0-9\s]*$"
        name="phone"
        id={id}
        placeholder="Phone"
        defaultValue={initializeDefaultValue()}
        onInput={handleOnInput}
        onPaste={handleOnPaste}
        onKeyDown={handleKeyDown}
        required={required}
        aria-required={required}
        className={cn(
          "placeholder:text-muted-foreground flex h-10 w-full flex-1 rounded-md border-none bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50",
        )}
        {...rest}
      />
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
