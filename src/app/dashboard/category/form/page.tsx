import { Page } from "@/components/elements/page-title";

import { CategoryForm } from "./_components/category-form";
import { CategoryFormAction } from "./_components/category-form-action";

type SearchParams = { [key: string]: string | string[] | undefined };

export default async function CategoryFormPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const breadcrumbs = [
    { href: "/dashboard", title: "Dashboard" },
    { href: "/dashboard/category", title: "Categories" },
    { href: "/dashboard/category/form", title: "Add Category" },
  ];

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Page.Title>Add Category</Page.Title>
          <Page.Breadcrumbs breadcrumbs={breadcrumbs} />
        </div>
        <div className="flex items-center gap-2">
          <CategoryFormAction />
        </div>
      </div>
      <CategoryForm searchParams={resolvedSearchParams} />
    </>
  );
}
