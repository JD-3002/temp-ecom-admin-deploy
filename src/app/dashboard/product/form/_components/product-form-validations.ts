import { z } from "zod";
/**
 * REQUIRED number coming from inputs:
 * - Accepts string/number and coerces to number
 * - Allows chaining .min(...)
 */
const requiredNumber = z.coerce.number({
  invalid_type_error: "Must be a number",
});
/**
 * OPTIONAL number from inputs where user may leave it blank (""):
 * - First, map ""/null/undefined to undefined
 * - Then, accept either a coerced number OR undefined
 * This lets you keep number validations (like .min) on the number branch.
 */
const optionalNumber = z.preprocess(
  (val) =>
    val === "" || val === null || typeof val === "undefined" ? undefined : val,
  z.union([
    z.coerce.number({ invalid_type_error: "Must be a number" }),
    z.undefined(),
  ]),
);
export const ProductFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  images: z.array(z.string()).optional(),
  // price is REQUIRED and must be >= 1
  price: requiredNumber.min(1, "Price is required"),
  discountPrice: optionalNumber.refine(
    (v) => v === undefined || v >= 0,
    "Discount price cannot be negative",
  ),
  wholesalePrice: optionalNumber.refine(
    (v) => v === undefined || v >= 0,
    "Wholesale price cannot be negative",
  ),
  summary: z.string().min(1, "Description is required"),
  quantity: z
    .string()
    .min(1, "Quantity is required")
    .refine((val) => !isNaN(parseInt(val)), {
      message: "Quantity must be a valid number",
    }),
  wholesaleOrderQuantity: z
    .string()
    .refine((val) => val === "" || !isNaN(parseInt(val)), {
      message: "Wholesale order quantity must be a valid number",
    })
    .optional(),
  unitsPerCarton: z
    .string()
    .refine((val) => val === "" || !isNaN(parseInt(val)), {
      message: "Units per carton must be a valid number",
    })
    .optional(),
  inStock: z.boolean().default(true),
  isActive: z.boolean().default(true),
  categoryIds: z
    .array(z.string().uuid())
    .min(1, "At least one category is required"),
  brandId: z.string().uuid("Brand selection is required").optional(),
});
export type ProductFormValues = z.infer<typeof ProductFormSchema>;
