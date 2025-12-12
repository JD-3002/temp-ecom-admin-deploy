import { Page } from "@/components/elements/page-title";

import { ProductTable } from "./components/category-table";
// import { ProductFormAction } from "./form/_components/category-form-action";
import { ProductPageAction } from "./components/category-page-action";

export default function ProductFormPage() {
  const breadcrumbs = [
    {
      href: "/dashboard",
      title: "Dashboard",
    },
    {
      href: "/dashboard/category",
      title: "Categories",
    },
  ];
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Page.Title>Parent Category Management</Page.Title>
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
