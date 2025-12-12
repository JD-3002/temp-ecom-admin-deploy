import { Page } from "@/components/elements/page-title";
import { ProductForm } from "./_components/product-form";
import { ProductFormAction } from "./_components/product-form-action";

export default async function ProductFormPage({ searchParams }: any) {
  const breadcrumbs = [
    {
      href: "/dashboard",
      title: "Dashboard",
    },
    {
      href: "/dashboard/product",
      title: "Products",
    },
    {
      href: "/dashboard/product/form",
      title: "Add Product",
    },
  ];
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Page.Title>Add Product</Page.Title>
          <Page.Breadcrumbs breadcrumbs={breadcrumbs} />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <ProductFormAction />
        </div>
      </div>
      <ProductForm searchParams={await searchParams} />
    </>
  );
}
