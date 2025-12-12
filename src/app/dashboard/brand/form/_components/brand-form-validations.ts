"use client";

import { z } from "zod";

export const BrandFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});

export type BrandFormValues = z.infer<typeof BrandFormSchema>;

