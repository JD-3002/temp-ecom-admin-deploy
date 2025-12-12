"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useState } from "react";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLoginUser } from "@/lib/api/users/user";
import useStore from "@/lib/store";
import { useAuthStore } from "@/lib/store/auth";
import FormElement from "@/components/elements/form-elements";
import { FormInput } from "@/components/elements/form-elements/form-tags";
import { LoginFormValues } from "./login-form-validation";
import { AxiosError } from "axios";

export function LoginForm() {
  const authStore = useStore(useAuthStore, (state) => state);
  const { push } = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const from = searchParams.get("from") || "/dashboard";

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onSubmit",
  });

  const { mutateAsync } = useLoginUser();

  const onSubmit: SubmitHandler<LoginFormValues> = async (data) => {
    const { email, password } = data;

    if (email === "" || password === "") {
      form.setError("root", {
        type: "manual",
        message: "Please enter your email and password",
      });
      return;
    }

    setIsLoading(true);

    await mutateAsync(
      { email, password },
      {
        onSuccess: (data) => {
          toast.success("Login successful! Redirecting...");
          authStore?.setUser({ ...data });
          setTimeout(() => push(from), 500);
        },
        onError: (error: Error | AxiosError) => {
          const errorMessage =
            error instanceof AxiosError && error.response
              ? error.response.data.message
              : error.message;
          toast.error(`Login failed: ${errorMessage}`);
          setIsLoading(false);
        },
      },
    );
  };

  return (
    <>
      {form.formState.errors && form.formState.errors.root && (
        <div className="mb-4 flex items-center space-x-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="flex-1">{form.formState.errors.root.message}</div>
        </div>
      )}

      <FormElement
        form={form}
        onFormSubmit={onSubmit}
        className="space-y-5 p-3"
        id="form-login"
      >
        <FormElement.Field
          name="email"
          render={({ field }) => (
            <FormElement.Item>
              <FormElement.Label
                htmlFor="email"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Email Address
              </FormElement.Label>
              <FormElement.Control>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <FormInput
                    {...field}
                    type="email"
                    placeholder="Enter your email here"
                    id="input-email"
                    autoComplete="email"
                    className="pl-10 transition-all focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        <FormElement.Field
          name="password"
          render={({ field }) => (
            <FormElement.Item required>
              <div className="flex items-center justify-between">
                <FormElement.Label
                  htmlFor="password"
                  className="text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Password
                </FormElement.Label>
              </div>
              <FormElement.Control>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <FormInput
                    {...field}
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    id="input-password"
                    autoComplete="current-password"
                    className="pr-10 pl-10 transition-all focus:ring-2 focus:ring-orange-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        <Button
          type="submit"
          disabled={isLoading}
          className="group w-full bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              <span>Signing in...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-2">
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          )}
        </Button>
      </FormElement>
    </>
  );
}
