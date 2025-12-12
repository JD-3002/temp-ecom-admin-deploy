import { Page } from "@/components/elements/page-title";

import { ProductTable } from "./components/product-table";
import { ProductFormAction } from "./form/_components/product-form-action";
import { ProductPageAction } from "./components/product-page-action";

export default function ProductFormPage() {
  const breadcrumbs = [
    {
      href: "/dashboard",
      title: "Dashboard",
    },
    {
      href: "/dashboard/product",
      title: "Products",
    },
  ];
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Page.Title>Product Management</Page.Title>
          <Page.Breadcrumbs breadcrumbs={breadcrumbs} />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <ProductPageAction />
        </div>
      </div>
      <ProductTable />
    </>
  );
}
