import { Page } from "@/components/elements/page-title";

import { CategoryForm } from "./_components/category-form";
import { ParentCategoryFormAction } from "./_components/category-form-action";

type SearchParams = { [key: string]: string | string[] | undefined };

export default async function ParentCategoryFormPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParams>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const breadcrumbs = [
    { href: "/dashboard", title: "Dashboard" },
    { href: "/dashboard/parent-category", title: "Parent Categories" },
    { href: "/dashboard/parent-category/form", title: "Add Parent Category" },
  ];

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Page.Title>Add Parent Category</Page.Title>
          <Page.Breadcrumbs breadcrumbs={breadcrumbs} />
        </div>
        <div className="flex items-center gap-2">
          <ParentCategoryFormAction />
        </div>
      </div>
      <CategoryForm searchParams={resolvedSearchParams} />
    </>
  );
}
