"use client";

import { z } from "zod";

export const CategoryFormSchema = z.object({
  name: z.string().min(1, "Name is required"),

  description: z.string().optional(),
  image: z.string().optional(),
  displayOrder: z
    .preprocess((val) => (val === "" ? undefined : val), z.coerce.number())
    .optional(),
  isActive: z.boolean().default(true),
  parentCategoryId: z.string().uuid().optional(),
});

export type CategoryFormValues = z.infer<typeof CategoryFormSchema>;
