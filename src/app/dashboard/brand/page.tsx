import { Page } from "@/components/elements/page-title";

import { BrandTable } from "./components/brand-table";
import { BrandPageAction } from "./components/brand-page-action";

export default function BrandPage() {
  const breadcrumbs = [
    { href: "/dashboard", title: "Dashboard" },
    { href: "/dashboard/brand", title: "Brands" },
  ];

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Page.Title>Brand Management</Page.Title>
          <Page.Breadcrumbs breadcrumbs={breadcrumbs} />
        </div>
        <div className="flex items-center gap-2">
          <BrandPageAction />
        </div>
      </div>
      <BrandTable />
    </>
  );
}

