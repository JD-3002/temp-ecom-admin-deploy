import { Textarea } from "@/components/ui/textarea";
import React from "react";
import { cn } from "@/lib/utils";

interface TextareaType {
  value: string;
  name: string;
  label?: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
  placeholder?: string;
  error?: string;
}

const TextareaType: React.FC<TextareaType> = ({
  label,
  name,
  value,
  onChange,
  rows = 4,
  placeholder = "",
  error,
}) => {
  return (
    <div className="textarea-group">
      {label && <label htmlFor={name}>{label}</label>}
      <Textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        className={cn("Textarea", error && "input-error")}
      />
      {error && <span className="error-text">{error}</span>}
    </div>
  );
};
