"use client";

import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FormElement from "@/components/elements/form-elements";
import {
  FormInput,
  FormTextarea,
} from "@/components/elements/form-elements/form-tags";
import { BrandFormSchema, BrandFormValues } from "./brand-form-validations";
import { useCreateBrand } from "@/lib/api/brands/brands";
import { useRouter } from "next/navigation";

const defaultValues: Partial<BrandFormValues> = {
  name: "",
  description: "",
};

export type BrandFormProps = {
  searchParams?: { [key: string]: string | string[] | undefined };
};

export function BrandForm({ searchParams }: BrandFormProps) {
  const form = useForm<BrandFormValues>({
    resolver: zodResolver(BrandFormSchema),
    defaultValues,
    mode: "onBlur",
  });
  const { mutateAsync: createBrand, isPending } = useCreateBrand();
  const router = useRouter();

  const onSubmit: SubmitHandler<BrandFormValues> = async (data) => {
    try {
      await createBrand({
        name: data.name,
        description: data.description,
      });
      toast.success("Brand saved successfully");
      router.push("/dashboard/brand");
      form.reset(defaultValues);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save brand";
      toast.error(message);
    }
  };

  return (
    <FormElement
      form={form}
      onFormSubmit={onSubmit}
      className="space-y-4"
      id="form-brand"
      horizontal
    >
      <div className="space-y-4">
        <FormElement.Field
          name="name"
          render={({ field }) => (
            <FormElement.Item required>
              <FormElement.Label htmlFor="brand-name">Name</FormElement.Label>
              <FormElement.Control>
                <FormInput
                  {...field}
                  id="brand-name"
                  type="text"
                  placeholder="Enter brand name"
                  autoComplete="off"
                  disabled={isPending}
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        <FormElement.Field
          name="description"
          render={({ field }) => (
            <FormElement.Item>
              <FormElement.Label htmlFor="brand-description">
                Description
              </FormElement.Label>
              <FormElement.Control>
                <FormTextarea
                  {...field}
                  rows={5}
                  placeholder="Add a short description"
                  id="brand-description"
                  autoComplete="off"
                  className="h-30"
                  disabled={isPending}
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />
      </div>
    </FormElement>
  );
}
