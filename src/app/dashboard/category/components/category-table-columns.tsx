import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";

export interface CategoryRow {
  id: string;
  name: string;
  slug?: string;
  description?: string | null;
  image?: string | null;
  isActive: boolean;
  displayOrder?: number;
  parentCategoryId?: string | null;
  createdAt: string;
  updatedAt: string;
  parentCategory?: {
    id: string;
    name: string;
    description?: string | null;
    image?: string | null;
    createdAt?: string;
    updatedAt?: string;
  } | null;
}

export function CategoryTableColumns(): ColumnDef<CategoryRow>[] {
  return [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Category Name" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex w-[22.25rem] items-center">
            {row.getValue("name")}
          </div>
        );
      },
      filterFn: (row, id, value) => {
        return Array.isArray(value) && value.includes(row.getValue(id));
      },
    },

    {
      accessorKey: "description",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Description" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex w-[22.25rem] items-center">
            {row.getValue("description")}
          </div>
        );
      },
    },

    {
      accessorKey: "parentCategory.name",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Parent Category" />
      ),
      cell: ({ row }) => {
        const parentName =
          row.original.parentCategory?.name ??
          (row.original.parentCategoryId ? "" : "None");
        return (
          <div className="flex w-[22.25rem] items-center">
            <span className="text-sm">{parentName}</span>
          </div>
        );
      },
    },

    {
      accessorKey: "isActive",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="isActive" />
      ),
      cell: ({ row }) => {
        const status =
          row.getValue("isActive") === true ? "Active" : "Inactive";
        return (
          <>
            {status === "Active" ? (
              <Badge className="bg-green-500">{status}</Badge>
            ) : (
              <Badge variant="destructive">{status}</Badge>
            )}
          </>
        );
      },
      filterFn: (row, id, value) => {
        return Array.isArray(value) && value.includes(row.getValue(id));
      },
    },
  ];
}
