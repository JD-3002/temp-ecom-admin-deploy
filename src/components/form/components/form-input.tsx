import React from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

interface InputType {
  label?: string;
  type?: string;
  name: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  errorMessage?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
}

const FormInput: React.FC<InputType> = ({
  label,
  type,
  name,
  value,
  onChange,
  error,
  errorMessage,
  suffix,
  prefix,
}) => {
  return (
    <div className="input-group">
      {label && <label htmlFor={name}>{label}</label>}
      {prefix}
      <Input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className={cn("input", error && "input-error")}
      />
      {suffix}
      {error && (
        <span className="error-text">
          {error}
          {errorMessage}
        </span>
      )}
    </div>
  );
};
export default FormInput;
