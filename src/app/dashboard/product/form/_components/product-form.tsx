"use client";

import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { NumericFormat } from "react-number-format";

import FormElement from "@/components/elements/form-elements";
import {
  FormInput,
  FormSelect,
} from "@/components/elements/form-elements/form-tags";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/elements/icon";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ProductFormSchema,
  ProductFormValues,
} from "./product-form-validations";
import { Switch } from "@/components/ui/switch";
import { useGetCategories } from "@/lib/api/categories/category";
import {
  useAddProduct,
  useEditProduct,
  useGetProductbyId,
} from "@/lib/api/product/product";
import { useGetBrands } from "@/lib/api/brands/brands";
import React from "react";
import { useRouter } from "next/navigation";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

const defaultValues: Partial<ProductFormValues> = {
  title: "",
  images: [],
  // price is required; start undefined so it doesn’t auto-fail min(1) before user input
  price: undefined as unknown as number,
  wholesalePrice: undefined as unknown as number,
  discountPrice: undefined as unknown as number,
  summary: "",
  quantity: "",
  wholesaleOrderQuantity: "",
  unitsPerCarton: "",
  inStock: true,
  isActive: true,
  categoryIds: [],
  brandId: undefined as unknown as string,
};

export type ProductFormProps = {
  searchParams?: { [key: string]: string | string[] | undefined };
};

export function ProductForm({ searchParams }: ProductFormProps) {
  const { product_id: id } = searchParams ?? {};
  const isAddMode = !id;
  const router = useRouter();
  const [urlImages, setUrlImages] = React.useState<string[]>(
    defaultValues.images ?? [],
  );
  const [imageUrlInput, setImageUrlInput] = React.useState("");
  const [hasUserModifiedImages, setHasUserModifiedImages] =
    React.useState(false);
  const [imageInputMode, setImageInputMode] = React.useState<"upload" | "url">(
    "url",
  );

  const { data: category } = useGetCategories();
  const { data: brands } = useGetBrands();
  const { data: product } = useGetProductbyId(id as string);

  const categoryOptions =
    category?.map((cat: any) => ({
      id: cat.id,
      label: cat.name,
    })) || [];

  const brandOptions =
    brands?.map((brand: any) => ({
      id: brand.id,
      label: brand.name,
    })) || [];

  const { mutateAsync: addProduct } = useAddProduct();
  const { mutateAsync: editProduct } = useEditProduct();

  const editValues: any = React.useMemo(() => {
    return (
      product && {
        title: product.title,
        images: product.images,
        price: product.price, // numbers are fine here
        wholesalePrice: product.wholesalePrice,
        summary: product.summary,
        quantity: product.quantity,
        wholesaleOrderQuantity: product.wholesaleOrderQuantity || "",
        unitsPerCarton: product.unitsPerCarton
          ? String(product.unitsPerCarton)
          : "",
        inStock: product.inStock,
        isActive: product.isActive,
        categoryIds: product.categories?.map((c: any) => c.id) || [],
        brandId: product.brand?.id,
        discountPrice: product.discountPrice,
      }
    );
  }, [product]);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(ProductFormSchema),
    defaultValues: isAddMode ? defaultValues : editValues,
    mode: "onBlur",
  });
  const combinedImages = React.useMemo(() => [...urlImages], [urlImages]);

  React.useEffect(() => {
    const current = form.getValues("images") ?? [];
    const hasChanged =
      combinedImages.length !== current.length ||
      combinedImages.some((value, index) => value !== current[index]);
    if (hasChanged) {
      form.setValue("images", combinedImages, {
        shouldDirty: hasUserModifiedImages,
        shouldValidate: true,
      });
    }
  }, [combinedImages, form, hasUserModifiedImages]);

  React.useEffect(() => {
    if (!isAddMode && product?.images && !form.formState.isDirty) {
      setUrlImages(product.images);
      setHasUserModifiedImages(false);
    }
  }, [isAddMode, product, form.formState.isDirty]);

  React.useEffect(() => {
    if (isAddMode) {
      setUrlImages([]);
      setHasUserModifiedImages(false);
    }
  }, [isAddMode]);

  const handleAddImageUrl = React.useCallback(() => {
    const entries = imageUrlInput
      .split(/[\n,]+/)
      .map((entry) => entry.trim())
      .filter(Boolean);
    if (!entries.length) return;
    setUrlImages((prev) => {
      const existing = new Set(prev);
      const next = [...prev];
      entries.forEach((entry) => {
        if (!existing.has(entry)) {
          next.push(entry);
          existing.add(entry);
        }
      });
      return next;
    });
    setImageUrlInput("");
    setHasUserModifiedImages(true);
  }, [imageUrlInput]);

  const handleRemoveUrlImage = React.useCallback((index: number) => {
    setUrlImages((prev) => prev.filter((_, idx) => idx !== index));
    setHasUserModifiedImages(true);
  }, []);

  React.useEffect(() => {
    if (!isAddMode && product) {
      form.reset(editValues);
    }
  }, [product, isAddMode, form, editValues]);

  const onSubmit: SubmitHandler<ProductFormValues> = async (data: any) => {
    const priceValue =
      typeof data.price === "number" ? data.price : Number(data.price) || 0;
    const discountPriceValue =
      data.discountPrice === undefined
        ? undefined
        : typeof data.discountPrice === "number"
          ? data.discountPrice
          : Number(data.discountPrice) || 0;
    const wholesalePriceValue =
      data.wholesalePrice === undefined
        ? undefined
        : typeof data.wholesalePrice === "number"
          ? data.wholesalePrice
          : Number(data.wholesalePrice) || 0;

    const processedData = {
      ...data,
      price: priceValue,
      wholesalePrice: wholesalePriceValue,
      discountPrice:
        discountPriceValue === undefined ? priceValue : discountPriceValue,
      unitsPerCarton:
        data.unitsPerCarton && data.unitsPerCarton !== ""
          ? Number(data.unitsPerCarton)
          : undefined,
    };

    if (isAddMode) {
      await addProduct(processedData);
    } else {
      await editProduct({ id: id as string, data: processedData });
    }
    router.push("/dashboard/product");
    toast.success(`Product ${isAddMode ? "created" : "updated"} successfully`);
  };

  return (
    <FormElement
      form={form}
      onFormSubmit={onSubmit}
      className="space-y-4"
      id="form-product"
      horizontal
    >
      <div className="space-y-4">
        {/* Categories */}
        <FormElement.Field
          name="categoryIds"
          render={({ field }) => (
            <FormElement.Item required>
              <FormElement.Label htmlFor="input-categoryIds">
                Categories
              </FormElement.Label>
              <FormElement.Control>
                <FormSelect
                  type="multi"
                  showMultiSelectValues="inside"
                  fetcher={() => Promise.resolve(categoryOptions)}
                  getOptionValue={(cat: any) => cat.id}
                  getDisplayValue={(cat) => cat.label}
                  renderOption={(cat) => cat.label}
                  value={field.value || []}
                  onChange={field.onChange}
                  label="Categories"
                  placeholder="Select categories"
                  // isLoading={isCategoryLoading} // Show loading state if needed
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        {/* Brand */}
        <FormElement.Field
          name="brandId"
          render={({ field }) => (
            <FormElement.Item required>
              <FormElement.Label htmlFor="input-brandId">
                Brand
              </FormElement.Label>
              <FormElement.Control>
                <FormSelect
                  type="single"
                  options={brandOptions}
                  getOptionValue={(brand: any) => brand.id}
                  getDisplayValue={(brand) => brand.label}
                  renderOption={(brand) => brand.label}
                  value={field.value ?? ""}
                  onValueChange={field.onChange}
                  label="Brand"
                  placeholder="Select brand"
                  searchable
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        {/* Title */}
        <FormElement.Field
          name="title"
          render={({ field }) => (
            <FormElement.Item required>
              <FormElement.Label htmlFor="input-title">Title</FormElement.Label>
              <FormElement.Control>
                <FormInput
                  {...field}
                  id="input-title"
                  type="text"
                  placeholder="Enter product title"
                  autoComplete="off"
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        {/* Images */}
        <FormElement.Field
          name="images"
          render={({ field }) => {
            const previewImages = Array.isArray(field.value)
              ? (field.value as string[])
              : [];
            return (
              <FormElement.Item>
                <FormElement.Label htmlFor="input-images">
                  Product Images
                </FormElement.Label>
                <FormElement.Control>
                  <div className="space-y-6">
                    <Tabs
                      value={imageInputMode}
                      onValueChange={(value) =>
                        setImageInputMode(value as "upload" | "url")
                      }
                      className="w-full"
                    >
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="url">Image URLs</TabsTrigger>
                        <TabsTrigger value="upload">Upload files</TabsTrigger>
                      </TabsList>
                      <TabsContent value="upload">
                        <div className="bg-muted/40 rounded-md border border-dashed p-4 text-center">
                          <p className="font-medium">
                            File uploads coming soon
                          </p>
                          <p className="text-muted-foreground text-sm">
                            You&apos;ll be able to upload product images
                            directly from your device in a future update.
                          </p>
                        </div>
                      </TabsContent>
                      <TabsContent value="url">
                        <div className="space-y-2">
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <FormInput
                              type="text"
                              value={imageUrlInput}
                              onChange={(event) =>
                                setImageUrlInput(event.target.value)
                              }
                              onBlur={field.onBlur}
                              placeholder="https://example.com/image.jpg"
                              disabled={form.formState.isSubmitting}
                            />
                            <Button
                              type="button"
                              onClick={handleAddImageUrl}
                              disabled={!imageUrlInput.trim()}
                            >
                              Add URL
                            </Button>
                          </div>
                          {urlImages.length > 0 && (
                            <ul className="space-y-2">
                              {urlImages.map((url, index) => (
                                <li
                                  key={`${url}-${index}`}
                                  className="flex items-center gap-3 rounded-md border p-2"
                                >
                                  <div className="bg-muted h-12 w-12 overflow-hidden rounded-md">
                                    <img
                                      src={url}
                                      alt={`Image URL ${index + 1}`}
                                      className="h-full w-full object-cover"
                                    />
                                  </div>
                                  <span className="flex-1 truncate text-xs">
                                    {url}
                                  </span>
                                  <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => handleRemoveUrlImage(index)}
                                  >
                                    <Icon name="Trash" className="h-4 w-4" />
                                    <span className="sr-only">
                                      Remove image
                                    </span>
                                  </Button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </TabsContent>
                    </Tabs>
                    {previewImages.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-muted-foreground text-sm font-medium">
                          Selected images ({previewImages.length})
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {previewImages.map((src, index) => (
                            <div
                              key={`${src}-${index}`}
                              className="overflow-hidden rounded-md border"
                            >
                              <img
                                src={src}
                                alt={`Product image ${index + 1}`}
                                className="h-32 w-full object-cover"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </FormElement.Control>
              </FormElement.Item>
            );
          }}
        />

        {/* Price (REQUIRED) */}
        <FormElement.Field
          name="price"
          render={() => (
            <FormElement.Item required>
              <FormElement.Label htmlFor="input-price">Price</FormElement.Label>
              <FormElement.Control>
                <Controller
                  name="price"
                  control={form.control}
                  defaultValue={undefined as unknown as number}
                  render={({ field }) => (
                    <NumericFormat
                      id="input-price"
                      thousandSeparator=","
                      decimalScale={2}
                      fixedDecimalScale
                      prefix="$ "
                      value={field.value ?? ""}
                      onValueChange={({ floatValue }) => {
                        field.onChange(
                          typeof floatValue === "number"
                            ? floatValue
                            : undefined,
                        );
                      }}
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />
                  )}
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        {/* Discount Price */}
        <FormElement.Field
          name="discountPrice"
          render={() => (
            <FormElement.Item>
              <FormElement.Label htmlFor="input-discountPrice">
                Discount Price
              </FormElement.Label>
              <FormElement.Control>
                <Controller
                  name="discountPrice"
                  control={form.control}
                  defaultValue={undefined as unknown as number}
                  render={({ field }) => (
                    <NumericFormat
                      id="input-discountPrice"
                      thousandSeparator=","
                      decimalScale={2}
                      fixedDecimalScale
                      prefix="$ "
                      value={field.value ?? ""}
                      onValueChange={({ floatValue }) =>
                        field.onChange(
                          typeof floatValue === "number"
                            ? floatValue
                            : undefined,
                        )
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />
                  )}
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        {/* Wholesale Price */}
        <FormElement.Field
          name="wholesalePrice"
          render={() => (
            <FormElement.Item>
              <FormElement.Label htmlFor="input-wholesalePrice">
                Wholesale Price
              </FormElement.Label>
              <FormElement.Control>
                <Controller
                  name="wholesalePrice"
                  control={form.control}
                  defaultValue={undefined as unknown as number}
                  render={({ field }) => (
                    <NumericFormat
                      id="input-wholesalePrice"
                      thousandSeparator=","
                      decimalScale={2}
                      fixedDecimalScale
                      prefix="$ "
                      value={field.value ?? ""}
                      onValueChange={({ floatValue }) =>
                        field.onChange(
                          typeof floatValue === "number"
                            ? floatValue
                            : undefined,
                        )
                      }
                      className="w-full rounded-md border border-gray-300 px-3 py-2"
                    />
                  )}
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />
        {/* Quantity */}
        <FormElement.Field
          name="quantity"
          render={({ field }) => (
            <FormElement.Item required>
              <FormElement.Label htmlFor="input-quantity">
                Quantity
              </FormElement.Label>
              <FormElement.Control>
                <FormInput
                  {...field}
                  value={field.value ?? ""}
                  id="input-quantity"
                  type="text"
                  placeholder="Enter product Quantity"
                  autoComplete="off"
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        {/* Wholesale Order Quantity */}
        <FormElement.Field
          name="wholesaleOrderQuantity"
          render={({ field }) => (
            <FormElement.Item>
              <FormElement.Label htmlFor="input-wholesaleOrderQuantity">
                Wholesale Order Quantity
              </FormElement.Label>
              <FormElement.Control>
                <FormInput
                  {...field}
                  value={field.value ?? ""}
                  id="input-wholesaleOrderQuantity"
                  type="text"
                  placeholder="Enter wholesale order quantity"
                  autoComplete="off"
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        {/* Units Per Carton */}
        <FormElement.Field
          name="unitsPerCarton"
          render={({ field }) => (
            <FormElement.Item>
              <FormElement.Label htmlFor="input-unitsPerCarton">
                Units per Carton
              </FormElement.Label>
              <FormElement.Control>
                <FormInput
                  {...field}
                  value={field.value ?? ""}
                  id="input-unitsPerCarton"
                  type="text"
                  placeholder="Enter units per carton"
                  autoComplete="off"
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        {/* Summary */}
        <FormElement.Field
          name="summary"
          render={({ field }) => (
            <FormElement.Item>
              <FormElement.Label htmlFor="input-summary">
                Description
              </FormElement.Label>
              <FormElement.Control>
                <RichTextEditor
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="Describe the product"
                />
              </FormElement.Control>
            </FormElement.Item>
          )}
        />

        {/* In Stock */}
        <FormElement.Field
          name={`inStock`}
          render={({ field }) => (
            <FormElement.Item>
              <FormElement.Label htmlFor="input-inStock">
                In Stock
              </FormElement.Label>
              <FormElement.Label htmlFor="input-inStock">
                <div className="flex space-x-2">
                  <Switch
                    id="airplane-mode"
                    checked={!!field.value}
                    onCheckedChange={field.onChange}
                  />
                </div>
              </FormElement.Label>
              <FormElement.Control>switch</FormElement.Control>
            </FormElement.Item>
          )}
        />
      </div>
    </FormElement>
  );
}
