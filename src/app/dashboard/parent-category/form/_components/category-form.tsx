"use client";

import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FormElement from "@/components/elements/form-elements";
import {
  FormInput,
  FormTextarea,
} from "@/components/elements/form-elements/form-tags";
import {
  CategoryFormSchema,
  CategoryFormValues,
} from "./category-form-validations";
import { useCreateParentCategory } from "@/lib/api/parent-category/parent_category";
import { useRouter } from "next/navigation";

const defaultValues: Partial<CategoryFormValues> = {
  name: "",
  description: "",
  image: "",
};

export type CategoryFormProps = {
  searchParams?: { [key: string]: string | string[] | undefined };
};

export function CategoryForm({ searchParams }: CategoryFormProps) {
  const { category_id: id } = searchParams ?? {};
  const isAddMode = !id;

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(CategoryFormSchema),
    defaultValues: defaultValues,
    mode: "onBlur",
  });

  const router = useRouter();
  const { mutateAsync: createParentCategory, isPending } =
    useCreateParentCategory();

  const onSubmit: SubmitHandler<CategoryFormValues> = async (data) => {
    try {
      await createParentCategory({
        name: data.name,
        description: data.description,
        image: data.image,
      });
      toast.success("Parent category saved successfully");
      form.reset(defaultValues);
      router.push("/dashboard/parent-category");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save category";
      toast.error(message);
    }
  };

  return (
    <FormElement
      form={form}
      onFormSubmit={onSubmit}
      className="space-y-4"
      id="form-category"
      horizontal
    >
      <div className="space-y-4">
        {/* Name */}
        <FormElement.Field
          name="name"
          render={({ field }) => (
            <FormElement.Item required>
              <FormElement.Label htmlFor="input-name">Name</FormElement.Label>
              <FormElement.Control>
                <FormInput
                  {...field}
                  id="input-name"
                  type="text"
                  placeholder="Enter Parent category name"
                  autoComplete="off"
                  disabled={isPending}
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        {/* Description */}
        <FormElement.Field
          name="description"
          render={({ field }) => (
            <FormElement.Item>
              <FormElement.Label htmlFor="input-description">
                Description
              </FormElement.Label>
              <FormElement.Control>
                <FormTextarea
                  {...field}
                  onChange={field.onChange}
                  value={field.value}
                  rows={5}
                  placeholder="Please give your description"
                  id="input-description"
                  autoComplete="off"
                  className="h-30"
                  disabled={isPending}
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />
        <FormElement.Field
          name="image"
          render={({ field }) => (
            <FormElement.Item>
              <FormElement.Label htmlFor="input-image">Image</FormElement.Label>
              <FormElement.Control>
                <FormInput
                  type="file"
                  value={field.value}
                  onFileChange={field.onChange}
                  id="input-Image"
                  disabled
                />
              </FormElement.Control>
              <p className="mt-1 text-xs text-muted-foreground">
                Image upload is currently in development. Please continue without uploading for now.
              </p>
            </FormElement.Item>
          )}
        />
      </div>
    </FormElement>
  );
}
