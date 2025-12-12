"use client";

import * as React from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import FormElement from "@/components/elements/form-elements";
import {
  FormInput,
  FormSelect,
} from "@/components/elements/form-elements/form-tags";
import { Icon } from "@/components/elements/icon";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FormRadio } from "@/components/elements/form-elements/form-tags/radio";
import { cn } from "@/lib/utils";
import { UserFormSchema, UserFormValues } from "./user-form-validtions";
import { getPhoneData } from "@/components/elements/form-elements/form-tags/input/components/form-input-phone";
import { useAddUser, useGetUser } from "@/lib/api/users/user";
import { Switch } from "@/components/ui/switch";

const defaultValues: Partial<UserFormValues> = {
  isAddMode: true,
  user_role: "admin",
  firstname: "",
  lastname: "",
  email: "",
  phone: "",
  avatar: [],
  password: "",
  confirm: "",
  status: "active",
  username: "",
};
export type UserFormProps = {
  searchParams?: { [key: string]: string | string[] | undefined };
};

export function UserForm({ searchParams }: UserFormProps) {
  const { user_id: id } = searchParams ?? {};
  const isAddMode = !id;

  const {
    data: user,
    isLoading: isUserLoading,
    refetch: refetchQuery,
  } = useGetUser(id as string);

  console.log("object", user);

  const locationDefault = new URLSearchParams();
  locationDefault.set("limit", "0");
  locationDefault.set("sort", "name");

  const editValues: Partial<UserFormValues> = !isUserLoading &&
    user && {
      isAddMode: false,
      user_role: user.user_role,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      status:
        user.status === 1 || user.status === "active"
          ? "active"
          : user.status === 0 || user.status === "inactive"
            ? "inactive"
            : "inactive", // fallback to inactive
      location: user.location,
      password: user.password,
      confirm: user.password,
      username: user.username || "",
    };

  React.useEffect(() => {
    if (!isAddMode && !isUserLoading && !user) {
      toast.error("User not found");
    } else if (!isAddMode && isUserLoading) {
      toast.loading("Loading user details");
    } else if (!isAddMode && !isUserLoading && user) {
      refetchQuery();
    }
  }, [isAddMode, isUserLoading, user]);

  const form = useForm<UserFormValues>({
    resolver: zodResolver(UserFormSchema),
    defaultValues: !isAddMode ? editValues : defaultValues,
    mode: "onBlur",
  });

  let watchUserRole = form.watch("user_role");

  React.useEffect(() => {
    if (!isAddMode && user && !isUserLoading) {
      const { ...rest } = user;
      form.reset(rest);
    }
  }, [isAddMode, refetchQuery, user, isUserLoading]);

  const { mutateAsync: addRequest } = useAddUser();

  const onSubmit: SubmitHandler<UserFormValues> = async (data) => {
    const { confirm, isAddMode, ...rest } = data;
    const payload: any = { ...rest };
    // Only include status in edit mode if it exists
    if (!isAddMode && "status" in data) {
      payload.status = data.status;
    }
    // username is always included
    // Send payload to your API here
    console.log("Payload to send:", payload);
    await addRequest(payload);
    toast.success("User added successfuly");
  };

  const userRoleOptions = [
    { label: "Admin", value: "admin" },
    { label: "Employee", value: "employee" },
    { label: "User", value: "user" },
    { label: "Customer", value: "customer" },
  ];

  const statusOptions: { label: string; value: string }[] = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
  ];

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
              General
            </TabsTrigger>
          </TabsList>
          <TabsContent value="tab-general" className="w-full">
            {/* User Role */}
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

            {/* User Role */}
            <FormElement.Field
              name="user_role"
              render={({ field }) => (
                <FormElement.Item required>
                  <FormElement.Label htmlFor="input-user-role">
                    User Role
                  </FormElement.Label>
                  <FormElement.Control>
                    <FormSelect
                      {...field}
                      onChange={field.onChange}
                      value={field.value}
                      id="input-user-role"
                      type="single"
                      placeholder="Please select a user role"
                      disabled={form.formState.isSubmitting}
                      options={userRoleOptions}
                      getOptionValue={(option) => option.value}
                      getDisplayValue={(option) => option.value}
                      renderOption={(option) => option.label}
                      onValueChange={(value) => field.onChange(value)}
                      label="User Role"
                    />
                  </FormElement.Control>
                </FormElement.Item>
              )}
            />
            {/* Username */}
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
            {/* Location */}

            {/* First Name */}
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

            {/* Last Name */}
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

            {/* Email */}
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

            {/* Phone Number */}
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

            {/* Avatar */}
            <FormElement.Field
              name="avatar"
              render={({ field }) => (
                <FormElement.Item required>
                  <FormElement.Label htmlFor="input-avatar">
                    Avatar
                  </FormElement.Label>
                  <FormElement.Control>
                    <FormInput
                      type="file"
                      value={field.value}
                      onFileChange={field.onChange}
                      id="input-avatar"
                      disabled
                    />
                  </FormElement.Control>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Image upload is currently in development. Please continue without uploading for now.
                  </p>
                </FormElement.Item>
              )}
            />

            {/* Password */}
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

            {/* Confirm Password */}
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

            {/* Status */}
            <FormElement.Field
              name="status"
              render={({ field }) =>
                !isAddMode ? (
                  <FormElement.Item required className="w-full">
                    <FormElement.Label htmlFor="input-status">
                      Status
                    </FormElement.Label>
                    <FormElement.Control>
                      <div className="flex items-center gap-3">
                        <span
                          className={
                            field.value === "active"
                              ? "font-semibold text-green-600"
                              : "text-gray-400"
                          }
                        >
                          Active
                        </span>
                        <Switch
                          id="input-status"
                          checked={field.value === "active"}
                          onCheckedChange={(checked) =>
                            field.onChange(checked ? "active" : "inactive")
                          }
                          disabled={form.formState.isSubmitting}
                        />
                        <span
                          className={
                            field.value === "inactive"
                              ? "font-semibold text-red-600"
                              : "text-gray-400"
                          }
                        >
                          Inactive
                        </span>
                      </div>
                    </FormElement.Control>
                  </FormElement.Item>
                ) : (
                  <></>
                )
              }
            />
          </TabsContent>
        </Tabs>
      </FormElement>
    </>
  );
}
