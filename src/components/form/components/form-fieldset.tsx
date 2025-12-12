import React from "react";
import { cn } from "@/lib/utils";

interface FieldSetType {
  legend?: string;
  children: React.ReactNode;
  classname: string;
}

export function FieldSet({ legend, children, classname }: FieldSetType) {
  <fieldset className={cn("fieldset", `${classname || ""}`)}>
    {legend && <legend className="fieldset-legend">{legend}</legend>}
    {children}
  </fieldset>;
}
