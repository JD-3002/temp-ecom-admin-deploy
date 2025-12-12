import { Page } from "@/components/elements/page-title";

import { BrandForm } from "./_components/brand-form";
import { BrandFormAction } from "./_components/brand-form-action";

type SearchParams = { [key: string]: string | string[] | undefined };

export default async function BrandFormPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const breadcrumbs = [
    { href: "/dashboard", title: "Dashboard" },
    { href: "/dashboard/brand", title: "Brands" },
    { href: "/dashboard/brand/form", title: "Add Brand" },
  ];

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Page.Title>Add Brand</Page.Title>
          <Page.Breadcrumbs breadcrumbs={breadcrumbs} />
        </div>
      <div className="flex items-center gap-2">
        <BrandFormAction />
      </div>
    </div>
    <BrandForm searchParams={resolvedSearchParams} />
    </>
  );
}
