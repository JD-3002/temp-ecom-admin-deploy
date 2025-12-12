import { z } from "zod";

export const LoginFormSchema = z.object({
  email: z.string().or(z.literal("")),
  password: z.string().or(z.literal("")),
});

export type LoginFormValues = z.infer<typeof LoginFormSchema>;
