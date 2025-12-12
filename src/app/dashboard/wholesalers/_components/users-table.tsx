"use client";
import * as React from "react";
import { Column } from "@tanstack/react-table";
import { toast } from "sonner";
import { Table } from "@/components/elements/table";
import { DataTableSkeleton } from "@/components/data-table";
import { Skeleton } from "@/components/ui/skeleton";
import useStore from "@/lib/store";
import { useAuthStore } from "@/lib/store/auth";
import { useDeleteUser, useGetWholesaler } from "@/lib/api/users/user";
import { UsersTableColumns, IPayload } from "./users-table-columns";
import { useUsersTableFilters } from "./use-users-table-filter";
import { UsersTableFloatingBarActions } from "./users-table-floating-bar-actions";
import { UsersTableColumnActions } from "./users-table-column-actions";
import {
  DataTableAdvancedFilterField,
  DataTableFilterField,
  ExtendedColumnSort,
} from "@/types";

export function UsersTable() {
  const user = useStore(useAuthStore, (state) => state.user);
  const { params, sort } = useUsersTableFilters();
  // Pre-apply "User" role without mutating original URLSearchParams
  const computedParams = React.useMemo(() => {
    const p = new URLSearchParams(params);
    if (!p.has("userRole")) {
      p.set("userRole", "user");
    }
    return p;
  }, [params]);

  const {
    data: wholesalers,
    isLoading: isUsersLoading,
    refetch: refetchQuery,
  } = useGetWholesaler(computedParams.size > 0 ? computedParams : "");

  React.useEffect(() => {
    refetchQuery();
  }, [computedParams, refetchQuery]);

  const columns = UsersTableColumns();
  const filterFields: DataTableFilterField<IPayload>[] = [
    {
      id: "status" as Extract<keyof IPayload, string>,
      label: "Status",
      options: [
        { value: "active", label: "Active" },
        { value: "inactive", label: "Inactive" },
      ],
    },
    {
      id: "userRole" as Extract<keyof IPayload, string>,
      label: "User Role",
      options: [
        { value: "", label: "All" },
        { value: "user", label: "User" },
        { value: "su", label: "Su" },
      ],
    },
  ];
  const advanceFilterFields: DataTableAdvancedFilterField<IPayload>[] = [
    {
      id: "firstname" as Extract<keyof IPayload, string>,
      label: "First name",
      type: "text",
    },
    {
      id: "lastname" as Extract<keyof IPayload, string>,
      label: "Last name",
      type: "text",
    },
    {
      id: "status" as Extract<keyof IPayload, string>,
      label: "Status",
      type: "multi-select",
      options: [
        { value: "1", label: "Active" },
        { value: "0", label: "Inactive" },
      ],
    },
  ];

  const { mutateAsync: deleteUsers } = useDeleteUser();
  const resolveId = (row?: Pick<IPayload, "id" | "_id">) =>
    row?.id || row?._id;
  const isSelf = React.useCallback(
    (id?: string) => Boolean(user?._id && id && user._id === id),
    [user?._id],
  );
  const onDelete = async (row: IPayload | IPayload[]) => {
    if (Array.isArray(row)) {
      Promise.all(
        row.map(async (r) => {
          const targetId = resolveId(r);
          if (isSelf(targetId)) return toast.error("You can't delete yourself");
          return await deleteUsers(
            { id: targetId as string },
            {
              onSuccess: () => {
                toast.success("User deleted");
              },
              onError: (err) => {
                toast.error((err as Error).message);
              },
            },
          );
        }),
      );
    } else {
      const targetId = resolveId(row);
      if (isSelf(targetId)) return toast.error("You can't delete yourself");
      await deleteUsers(
        { id: targetId as string },
        {
          onSuccess: () => {
            toast.success("User deleted");
          },
          onError: (err) => {
            toast.error((err as Error).message);
          },
        },
      );
    }
  };

  const tableData: IPayload[] = React.useMemo(() => {
    if (Array.isArray(wholesalers)) return wholesalers as IPayload[];
    if (wholesalers && Array.isArray((wholesalers as any).data))
      return (wholesalers as any).data;
    return [];
  }, [wholesalers]);

  const pageCount = React.useMemo(() => {
    if (Array.isArray(wholesalers)) return undefined;
    return (wholesalers as any)?.pageCount;
  }, [wholesalers]);

  return (
    <>
      <React.Suspense fallback={<Skeleton className="h-7 w-52" />}>
        {/* Optional: date pickers or other controls */}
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
        {isUsersLoading ? (
          <DataTableSkeleton
            columnCount={columns.length}
            searchableColumnCount={1}
            filterableColumnCount={2}
          />
        ) : (
          <Table<IPayload>
            data={tableData}
            columns={columns as Column<IPayload>[]}
            sorting={sort as ExtendedColumnSort<IPayload>[]}
            pageCount={pageCount}
            filterFields={filterFields}
            advancedFilterFields={advanceFilterFields}
            hideEditActions
            onDelete={(row) => onDelete(row as IPayload)}
            floatingBarOptions={{
              onDelete: (row) => onDelete(row as IPayload[]),
              floatingActions(row) {
                return (
                  row && <UsersTableFloatingBarActions<IPayload> row={row} />
                );
              },
            }}
            columnActions={({ row }) => {
              return row && <UsersTableColumnActions<IPayload> row={row} />;
            }}
          />
        )}
      </React.Suspense>
    </>
  );
}
