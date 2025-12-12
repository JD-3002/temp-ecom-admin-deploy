"use client";

import * as React from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FormElement from "@/components/elements/form-elements";
import { FormInput } from "@/components/elements/form-elements/form-tags";
import { Icon } from "@/components/elements/icon";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserFormSchema, UserFormValues } from "./user-form-validtions";
import { useRegisterWholesaler } from "@/lib/api/users/user";

const defaultValues: Partial<UserFormValues> = {
  isAddMode: true,
  firstname: "",
  lastname: "",
  email: "",
  phone: "",
  password: "",
  confirm: "",
  username: "",
};

export function UserForm() {
  const form = useForm<UserFormValues>({
    resolver: zodResolver(UserFormSchema),
    defaultValues,
    mode: "onBlur",
  });

  const { mutateAsync: registerWholesaler } = useRegisterWholesaler();

  const onSubmit: SubmitHandler<UserFormValues> = async (data) => {
    const { confirm, isAddMode, ...rest } = data;
    await registerWholesaler(rest);
    toast.success("Wholesaler added successfully");
    form.reset(defaultValues);
  };

  return (
    <>
      {form.formState.errors && form.formState.errors.root && (
        <div className="mb-2 rounded bg-red-100 p-2 text-sm text-red-500">
          {form.formState.errors.root.message}
        </div>
      )}
      <FormElement
        form={form}
        onFormSubmit={onSubmit}
        className="space-y-4"
        id="form-user"
        horizontal
      >
        <Tabs defaultValue="tab-general" className="mt-5 w-full px-4">
          <TabsList className="flex w-full items-start justify-start">
            <TabsTrigger value="tab-general" className="w-1/7">
              Wholesaler
            </TabsTrigger>
          </TabsList>
          <TabsContent value="tab-general" className="w-full">
            <FormElement.Field
              name="isAddMode"
              render={({ field }) => (
                <FormElement.Item className="hidden" required>
                  <FormElement.Label
                    className="sr-only"
                    htmlFor="input-is-add-mode"
                  >
                    Is Add Mode
                  </FormElement.Label>
                  <FormElement.Control className="hidden">
                    <FormInput
                      type="hidden"
                      value={field.value}
                      id="input-is-add-mode"
                    />
                  </FormElement.Control>
                </FormElement.Item>
              )}
            />

            <FormElement.Field
              name="username"
              render={({ field }) => (
                <FormElement.Item required className="w-full">
                  <FormElement.Label htmlFor="input-username">
                    Username
                  </FormElement.Label>
                  <FormElement.Control>
                    <FormInput
                      {...field}
                      id="input-username"
                      type="text"
                      placeholder="Enter username"
                      autoComplete="off"
                      className="w-full"
                      disabled={form.formState.isSubmitting}
                    />
                  </FormElement.Control>
                </FormElement.Item>
              )}
            />

            <FormElement.Field
              name="firstname"
              render={({ field }) => (
                <FormElement.Item required>
                  <FormElement.Label htmlFor="input-firstname">
                    First Name
                  </FormElement.Label>
                  <FormElement.Control>
                    <FormInput
                      {...field}
                      onChange={field.onChange}
                      value={field.value}
                      type="text"
                      placeholder="Please enter your firstname"
                      disabled={form.formState.isSubmitting}
                      id="input-firstname"
                      autoComplete="off"
                      inputGroup
                      append={{
                        children: (
                          <FormElement.Label
                            htmlFor="input-firstname"
                            className="flex h-10 items-center justify-center pr-2"
                          ></FormElement.Label>
                        ),
                      }}
                    />
                  </FormElement.Control>
                </FormElement.Item>
              )}
            />

            <FormElement.Field
              name="lastname"
              render={({ field }) => (
                <FormElement.Item required>
                  <FormElement.Label htmlFor="input-lastname">
                    Last Name
                  </FormElement.Label>
                  <FormElement.Control>
                    <FormInput
                      {...field}
                      onChange={field.onChange}
                      value={field.value}
                      type="text"
                      placeholder="Please enter your lastname"
                      disabled={form.formState.isSubmitting}
                      id="input-lastname"
                      autoComplete="off"
                      inputGroup
                      append={{
                        children: (
                          <FormElement.Label
                            htmlFor="input-firstname"
                            className="flex h-10 items-center justify-center pr-2"
                          ></FormElement.Label>
                        ),
                      }}
                    />
                  </FormElement.Control>
                </FormElement.Item>
              )}
            />

            <FormElement.Field
              name="email"
              render={({ field }) => (
                <FormElement.Item required>
                  <FormElement.Label htmlFor="input-email">
                    Email
                  </FormElement.Label>
                  <FormElement.Control>
                    <FormInput
                      {...field}
                      onChange={field.onChange}
                      value={field.value}
                      type="email"
                      placeholder="Enter email"
                      disabled={form.formState.isSubmitting}
                      id="input-email"
                      autoComplete="off"
                      inputGroup
                      append={{
                        children: (
                          <FormElement.Label
                            htmlFor="input-email"
                            className="flex h-8 items-center justify-center pr-2"
                          >
                            <Icon name="Mail" />
                          </FormElement.Label>
                        ),
                      }}
                    />
                  </FormElement.Control>
                </FormElement.Item>
              )}
            />

            <FormElement.Field
              name="phone"
              render={({ field }) => (
                <FormElement.Item required>
                  <FormElement.Label htmlFor="input-phone">
                    Phone Number
                  </FormElement.Label>
                  <FormElement.Control>
                    <FormInput
                      {...field}
                      onChange={(value) => field.onChange(value)}
                      value={field.value}
                      type="phone"
                      placeholder="Enter your phone number"
                      disabled={form.formState.isSubmitting}
                      id="input-phone"
                      autoComplete="off"
                      defaultCountry="IN"
                      append={{
                        children: (
                          <FormElement.Label
                            htmlFor="input-phone"
                            className="flex h-8 items-center justify-center pr-2"
                          >
                            <Icon name="Phone" />
                          </FormElement.Label>
                        ),
                      }}
                    />
                  </FormElement.Control>
                </FormElement.Item>
              )}
            />

            <FormElement.Field
              name="password"
              render={({ field }) => (
                <FormElement.Item required>
                  <FormElement.Label htmlFor="input-password">
                    Password
                  </FormElement.Label>
                  <FormElement.Control>
                    <FormInput
                      {...field}
                      onChange={field.onChange}
                      value={field.value}
                      type="password"
                      placeholder="Enter password"
                      disabled={form.formState.isSubmitting}
                      id="input-password"
                      autoComplete="off"
                      inputGroup
                      append={{
                        children: (
                          <FormElement.Label
                            htmlFor="input-password"
                            className="flex h-10 items-center justify-center pr-2"
                          >
                            <Icon name="Lock" />
                          </FormElement.Label>
                        ),
                      }}
                    />
                  </FormElement.Control>
                </FormElement.Item>
              )}
            />

            <FormElement.Field
              name="confirm"
              render={({ field }) => (
                <FormElement.Item required>
                  <FormElement.Label htmlFor="input-confirm-password">
                    Confirm Password
                  </FormElement.Label>
                  <FormElement.Control>
                    <FormInput
                      {...field}
                      onChange={field.onChange}
                      value={field.value}
                      type="password"
                      placeholder="Enter confirm password"
                      disabled={form.formState.isSubmitting}
                      id="input-confirm-password"
                      autoComplete="off"
                      inputGroup
                      append={{
                        children: (
                          <FormElement.Label
                            htmlFor="input-password"
                            className="flex h-10 items-center justify-center pr-2"
                          >
                            <Icon name="Lock" />
                          </FormElement.Label>
                        ),
                      }}
                    />
                  </FormElement.Control>
                </FormElement.Item>
              )}
            />
          </TabsContent>
        </Tabs>
      </FormElement>
    </>
  );
}
