import * as z from "zod";

import { getPhoneData } from "@/components/elements/form-elements/form-tags/input/components/form-input-phone";

export const UserFormSchema = z
  .object({
    isAddMode: z.boolean().default(true),
    username: z.string().min(2, { message: "Username is required" }),
    firstname: z
      .string()
      .min(2, { message: "First name must be at least 2 characters" }),
    lastname: z
      .string()
      .min(2, { message: "Last name must be at least 2 characters" }),
    email: z
      .string()
      .email({ message: "Please enter a valid email address" }),
    phone: z
      .string()
      .refine((val) => val.length >= 8 && getPhoneData(val).isValid, {
        message: "Please enter a valid phone number",
      }),
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters" }),
    confirm: z
      .string()
      .min(6, { message: "Password must be at least 6 characters" }),
  })
  .superRefine((val, ctx) => {
    if (val.password !== val.confirm) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Password and Confirm Password do not match!",
        path: ["confirm"],
      });
    }
    return val;
  });

export type UserFormValues = z.infer<typeof UserFormSchema>;
