import * as z from "zod";

import { getPhoneData } from "@/components/elements/form-elements/form-tags/input/components/form-input-phone";

export const USER_ROLES = [
  { value: "admin", label: "Administrator" },
  { value: "supervisor", label: "Supervisor" },
  { value: "staff", label: "Staff" },
  { value: "employee", label: "Employee" },
  { value: "user", label: "User" },
  { value: "customer", label: "Customer" },
];

const UserRole = USER_ROLES.map((role) => role.value) as [string, ...string[]];

const defaultSchema = z
  .object({
    isAddMode: z.boolean(),
    user_role: z.enum(UserRole, {
      errorMap: () => ({ message: "Please select a user role" }),
    }),
    location: z.string().or(z.undefined()),
    avatar: z.array(z.instanceof(File)),
    firstname: z
      .string()
      .min(2, { message: "First name must be at least 2 characters" }),
    lastname: z
      .string()
      .min(2, { message: "Last name must be at least 2 characters" }),
    email: z
      .string()
      .email({ message: "Please enter email address" })
      .regex(
        /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
        {
          message: "Please enter a valid email address",
        },
      ),
    phone: z
      .string()
      .refine((val) => val.length >= 8 && getPhoneData(val).isValid, {
        message: "Please enter a valid phone number",
      }),
    status: z.string().or(z.undefined()),
    username: z.string().min(2, { message: "Username is required" }),
  })
  .superRefine((val, ctx) => {
    // if (val.password !== val.confirm) {
    //   ctx.addIssue({
    //     code: z.ZodIssueCode.custom,
    //     message: "Password and Confirm Password do not match!",
    //     path: ["confirm"],
    //   });
    // }

    if (val.user_role === "supervisor") {
      if (!val.location) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please select a location!",
          path: ["location"],
        });
      }
    }

    return val;
  });

const isAddSchema = z.object({
  isAddMode: z.literal(true),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" }),
  // .regex(
  //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d\w\W]{8,}$/,
  //   "Password must contain at least 8 characters, one uppercase, one lowercase and one number"
  // )
  // .refine((pass) => !pass.includes(" "), {
  //   message:
  //     "Password must contain at least 8 characters, one uppercase, one lowercase, one number and no spaces",
  // })
  confirm: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" }),
  // .regex(
  //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d\w\W]{8,}$/,
  //   "Password must contain at least 8 characters, one uppercase, one lowercase and one number"
  // )
  // .refine((pass) => !pass.includes(" "), {
  //   message:
  //     "Password must contain at least 8 characters, one uppercase, one lowercase, one number and no spaces",
  // })
  username: z.string().min(2, { message: "Username is required" }),
});

const isEditSchema = z.object({
  isAddMode: z.literal(false),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" })
    // .regex(
    //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d\w\W]{8,}$/,
    //   "Password must contain at least 8 characters, one uppercase, one lowercase and one number"
    // )
    // .refine((pass) => !pass.includes(" "), {
    //   message:
    //     "Password must contain at least 8 characters, one uppercase, one lowercase, one number and no spaces",
    // })
    .or(z.literal("")),
  confirm: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" })
    // .regex(
    //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d\w\W]{8,}$/,
    //   "Password must contain at least 8 characters, one uppercase, one lowercase and one number"
    // )
    // .refine((pass) => !pass.includes(" "), {
    //   message:
    //     "Password must contain at least 8 characters, one uppercase, one lowercase, one number and no spaces",
    // })
    .or(z.literal("")),
  username: z.string().optional(),
});

const isAddOrEditSchema = z.discriminatedUnion("isAddMode", [
  isAddSchema,
  isEditSchema,
]);

export const UserFormSchema = z
  .intersection(isAddOrEditSchema, defaultSchema)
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
