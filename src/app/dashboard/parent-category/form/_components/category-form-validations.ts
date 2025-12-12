"use client";

import { z } from "zod";

export const CategoryFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  image: z.string().optional(),
});

export type CategoryFormValues = z.infer<typeof CategoryFormSchema>;
