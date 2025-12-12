"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Column } from "@tanstack/react-table";
import { toast } from "sonner";

import { Table } from "@/components/elements/table";
import { DataTableSkeleton } from "@/components/data-table";
import { Skeleton } from "@/components/ui/skeleton";
import { FeatureFlagsProvider } from "@/components/elements/table/components/feature-flags-provider";

import { CategoryTableColumns, IExperiment } from "./category-table-columns";
import {
  useDeleteExperiment,
  useGetExperiments,
} from "@/lib/api/experiment/experiment";
import { useGetProducts } from "@/lib/api/product/product";
import {
  useDeleteCategory,
  useGetCategories,
} from "@/lib/api/categories/category";
import { useGetParentCategories } from "@/lib/api/parent-category/parent_category";

export function ProductTable() {
  const router = useRouter();

  // Placeholder data
  // const [data, setData] = React.useState<IExperiment[]>([
  //   {
  //     _id: "1",
  //     name: "Experiment 1",
  //     description: "Description for experiment 1",
  //     createdAt: new Date().toISOString(),
  //     updatedAt: new Date().toISOString(),
  //   },
  //   {
  //     _id: "2",
  //     name: "Experiment 2",
  //     description: "Description for experiment 2",
  //     createdAt: new Date().toISOString(),
  //     updatedAt: new Date().toISOString(),
  //   },
  // ]);

  const {
    data: parent_category,
    isLoading: isCategoryLoading,
    refetch: refetchQuery,
  } = useGetParentCategories();

  console.log("Categories", parent_category);

  React.useEffect(() => {
    refetchQuery();
  }, [refetchQuery]);

  const [isLoading, setIsLoading] = React.useState(false);

  const columns = CategoryTableColumns();

  const onEdit = (row: IExperiment | undefined) => {
    if (!row) return;
    router.push(`/dashboard/product/form?product_id=${row.id}`);
  };

  const { mutateAsync: deleteCategory } = useDeleteCategory();

  const onDelete = async (row: IExperiment | IExperiment[]) => {
    if (Array.isArray(row)) {
      Promise.all(
        row.map(async (r) => {
          return await deleteCategory(
            { id: r.id },
            {
              onSuccess: () => {
                toast.success("Categories deleted Successfully");
              },
              onError: (err) => {
                toast.error((err as Error).message);
              },
            },
          );
        }),
      );
    } else {
      await deleteCategory(
        { id: row.id },
        {
          onSuccess: () => {
            toast.success("Category deleted Successfully");
          },
          onError: (err) => {
            toast.error((err as Error).message);
          },
        },
      );
    }
  };

  // const dataWithId = data.map((item) => ({ ...item, id: item._id }));

  return (
    <>
      {/* <FeatureFlagsProvider> */}
      <React.Suspense fallback={<Skeleton className="h-7 w-52" />}>
        {/* Additional filters or controls can go here */}
      </React.Suspense>
      <React.Suspense
        fallback={
          <DataTableSkeleton
            columnCount={columns.length}
            searchableColumnCount={1}
            filterableColumnCount={2}
          />
        }
      >
        {isLoading ? (
          <DataTableSkeleton
            columnCount={columns.length}
            searchableColumnCount={1}
            filterableColumnCount={2}
          />
        ) : (
          <Table<IExperiment>
            data={parent_category || []}
            columns={columns as Column<IExperiment>[]}
            onEdit={onEdit}
            onDelete={(row) => onDelete(row as IExperiment)}
            pageCount={1}
            filterFields={[]}
            advancedFilterFields={[]}
            sorting={[]}
            // floatingBarOptions={{
            //   onDelete: onDelete,
            //   floatingActions: (rows) => (
            //     <>
            //       <input
            //         type="file"
            //         id="upload-file-input"
            //         accept=".csv, application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            //         style={{ display: "none" }}
            //         onChange={(e) => {
            //           const files = e.target.files;
            //           if (files && files.length > 0) {
            //             // Handle file upload logic here
            //             console.log("Uploaded files:", files);
            //             // Reset the input value to allow uploading the same file again if needed
            //             e.target.value = "";
            //           }
            //         }}
            //       />
            //       <button
            //         type="button"
            //         className="ml-2 rounded border border-gray-300 px-3 py-1 text-sm font-medium hover:bg-gray-100"
            //         onClick={() => {
            //           const fileInput =
            //             document.getElementById("upload-file-input");
            //           fileInput?.click();
            //         }}
            //       >
            //         Upload
            //       </button>
            //     </>
            //   ),
            // }}
          />
        )}
      </React.Suspense>
      {/* </FeatureFlagsProvider> */}
    </>
  );
}
