"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Column } from "@tanstack/react-table";

import { Table } from "@/components/elements/table";
import { DataTableSkeleton } from "@/components/data-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Option } from "@/types";

import { BrandTableColumns, IBrand } from "./brand-table-columns";
import { useDeleteBrand, useGetBrands } from "@/lib/api/brands/brands";

import { toast } from "sonner";
import { IExperiment } from "../../parent-category/components/category-table-columns";

export function BrandTable() {
  const router = useRouter();
  const [isLoading] = React.useState(false);
  const columns = React.useMemo(() => BrandTableColumns(), []);

  const {
    data: brand,
    isLoading: isBrandLoading,
    refetch: refetchQuery,
  } = useGetBrands();

  console.log(brand, "brand");
  React.useEffect(() => {
    refetchQuery();
  }, [refetchQuery]);

  const handleEdit = (row: IBrand | undefined) => {
    if (!row) return;
    router.push(`/dashboard/brand/form?brand_id=${row.id}`);
  };

  const { mutateAsync: deleteBrand } = useDeleteBrand();

  const onDelete = async (row: IExperiment | IExperiment[]) => {
    if (Array.isArray(row)) {
      Promise.all(
        row.map(async (r) => {
          return await deleteBrand(
            { id: r.id },
            {
              onSuccess: () => {
                toast.success("Brands deleted Successfully");
                refetchQuery();
              },
              onError: (err) => {
                toast.error((err as Error).message);
              },
            },
          );
        }),
      );
    } else {
      await deleteBrand(
        { id: row.id },
        {
          onSuccess: () => {
            toast.success("Brand deleted Successfully");
            refetchQuery();
          },
          onError: (err) => {
            toast.error((err as Error).message);
          },
        },
      );
    }
  };
  return (
    <>
      <React.Suspense fallback={<Skeleton className="h-7 w-52" />}>
        {/* Placeholder for future filters/tools */}
      </React.Suspense>
      <React.Suspense
        fallback={
          <DataTableSkeleton
            columnCount={columns.length}
            searchableColumnCount={1}
            filterableColumnCount={1}
          />
        }
      >
        {isLoading ? (
          <DataTableSkeleton
            columnCount={columns.length}
            searchableColumnCount={1}
            filterableColumnCount={1}
          />
        ) : (
          <Table<IBrand>
            data={brand || []}
            columns={columns as Column<IBrand>[]}
            onDelete={(row) => onDelete(row as IExperiment)}
            onEdit={handleEdit}
            pageCount={1}
            advancedFilterFields={[]}
            sorting={[]}
          />
        )}
      </React.Suspense>
    </>
  );
}
