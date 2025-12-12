import React from "react";

import {
  SubmitHandler,
  FieldValues,
  UseFormReturn,
  ControllerProps,
} from "react-hook-form";
import { Form, FormField } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import FormElementItem, { FormElementItemProps } from "./form-element-item";

type FormElementContext<TFieldValues extends FieldValues = FieldValues> =
  FormElement<TFieldValues>;

const FormElementContext = React.createContext<
  FormElement<FieldValues> | undefined
>(undefined);

function useFormElement() {
  const context = React.useContext(FormElementContext);
  if (!context) {
    throw new Error("useFormElement must be used within a FormElementProvider");
  }
  return context;
}

type FormElement<TFieldValues extends FieldValues = FieldValues> = {
  form: UseFormReturn<TFieldValues>;
  horizontal?: boolean;
  onFormSubmit?: SubmitHandler<TFieldValues>;
};

type FormElementProps<TFormValues extends FieldValues> =
  FormElement<TFormValues> &
    Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit" | "className"> &
    React.PropsWithChildren<unknown> & {
      // options: FormElement;
      className?: string;
      // formAttr?: Omit<
      //   React.FormHTMLAttributes<HTMLFormElement>,
      //   "onSubmit" | "className"
      // >;
      // onFormSubmit?: SubmitHandler<TFormValues>;
    };

export default function FormElement<
  TFormValues extends FieldValues = FieldValues,
>({
  children,
  form,
  horizontal,
  className,
  onFormSubmit,
  ...formAttr
}: FormElementProps<TFormValues>) {
  const onSubmit: SubmitHandler<TFormValues> = async (data) => {
    onFormSubmit?.(data);
  };

  return (
    <FormElementContext.Provider
      value={{ form, horizontal, onFormSubmit } as FormElement<FieldValues>}
    >
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className={cn("space-y-8", className)}
          {...formAttr}
        >
          {children}
        </form>
      </Form>
    </FormElementContext.Provider>
  );
}

type FormElementFieldProps = Omit<ControllerProps<FieldValues>, "control">;

FormElement.Field = function FormElementField({
  name,
  render,
  ...rest
}: FormElementFieldProps) {
  const { form } = useFormElement();
  return (
    <FormField control={form.control} name={name} render={render} {...rest} />
  );
};

FormElement.Item = function FormElementItemWrapper({
  children,
  required,
  className,
}: FormElementItemProps) {
  const { horizontal } = useFormElement();

  return (
    <FormElementItem
      horizontal={horizontal}
      required={required}
      className={className}
    >
      {children}
    </FormElementItem>
  );
};

FormElement.Control = FormElementItem.Control;
FormElement.Label = FormElementItem.Label;
