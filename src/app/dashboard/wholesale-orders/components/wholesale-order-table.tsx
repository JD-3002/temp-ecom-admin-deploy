"use client";

import * as React from "react";
import { Column } from "@tanstack/react-table";

import { Table } from "@/components/elements/table";
import { DataTableSkeleton } from "@/components/data-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Option } from "@/types";
import { useGetWholesaleOrders } from "@/lib/api/wholesale-orders/wholesale-orders";

import {
  IWholesaleOrder,
  WholesaleOrderTableColumns,
} from "./wholesale-order-table-columns";

const STATUS_FILTERS: Option[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

export function WholesaleOrderTable() {
  const { data, isLoading } = useGetWholesaleOrders();
  const columns = React.useMemo(() => WholesaleOrderTableColumns, []);

  return (
    <>
      <React.Suspense fallback={<Skeleton className="h-7 w-52" />}>
        {/* Placeholder for future controls */}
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
          <Table<IWholesaleOrder>
            data={(data as IWholesaleOrder[]) || []}
            columns={columns as Column<IWholesaleOrder>[]}
            pageCount={1}
            filterFields={[
              { id: "status", label: "Status", options: STATUS_FILTERS },
            ]}
            advancedFilterFields={[]}
            sorting={[]}
          />
        )}
      </React.Suspense>
    </>
  );
}

