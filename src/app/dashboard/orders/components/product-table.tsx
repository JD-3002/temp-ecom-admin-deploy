"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Column } from "@tanstack/react-table";
import { toast } from "sonner";
import {
  CircleCheckBig,
  CircleX,
  Clock,
  Package,
  PackageOpen,
  RefreshCw,
  Truck,
} from "lucide-react";

import { Table } from "@/components/elements/table";
import { DataTableSkeleton } from "@/components/data-table";
import { Skeleton } from "@/components/ui/skeleton";
import { FeatureFlagsProvider } from "@/components/elements/table/components/feature-flags-provider";

import { IOrder, ProductTableColumns } from "./product-table-columns";
import {
  useDeleteExperiment,
  useGetExperiments,
} from "@/lib/api/experiment/experiment";
import { useGetProducts } from "@/lib/api/product/product";
import { useGetOrders } from "@/lib/api/orders/orders";
import { useDeleteCategory } from "@/lib/api/categories/category";
import { Option } from "@/types";

const ORDER_STATUS_FILTERS: Option[] = [
  { value: "pending", label: "Pending", icon: Clock },
  { value: "confirmed", label: "Confirmed", icon: CircleCheckBig },
  { value: "processing", label: "Processing", icon: Package },
  { value: "shipped", label: "Shipped", icon: Truck },
  { value: "delivered", label: "Delivered", icon: PackageOpen },
  { value: "cancelled", label: "Cancelled", icon: CircleX },
  { value: "refunded", label: "Refunded", icon: RefreshCw },
];

export function ProductTable() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const orderFilters = React.useMemo(() => {
    if (!searchParams) return {};

    const filters: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      if (value) {
        filters[key] = value;
      }
    });

    return filters;
  }, [searchParams]);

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
    data: orders,
    isLoading: isOrderLoading,
    refetch: refetchQuery,
  } = useGetOrders(orderFilters);

  console.log("orders", orders);

  React.useEffect(() => {
    refetchQuery();
  }, [refetchQuery, orderFilters]);

  const [isLoading, setIsLoading] = React.useState(false);

  const columns = ProductTableColumns(refetchQuery);

  const onEdit = (row: IOrder | undefined) => {
    if (!row) return;
    router.push(`/dashboard/product/form?product_id=${row.id}`);
  };

  const { mutateAsync: deleteCategory } = useDeleteCategory();

  const onDelete = async (row: IOrder | IOrder[]) => {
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
          <Table<IOrder>
            data={orders || []}
            columns={columns as Column<IOrder>[]}
            onEdit={onEdit}
            onDelete={(row) => onDelete(row as IOrder)}
            pageCount={1}
            filterFields={[
              { id: "status", label: "Status", options: ORDER_STATUS_FILTERS },
            ]}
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
