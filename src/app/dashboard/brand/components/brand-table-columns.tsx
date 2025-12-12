import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";

export interface IBrand {
  id: string;
  name: string;
  description?: string;

  createdAt: string;
}

export function BrandTableColumns(): ColumnDef<IBrand>[] {
  return [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Brand Name" />
      ),
      cell: ({ row }) => (
        <div className="flex w-[18.75rem] items-center">
          {row.getValue("name")}
        </div>
      ),
    },
    {
      accessorKey: "description",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Description" />
      ),
      cell: ({ row }) => (
        <div className="text-muted-foreground flex w-[22.25rem] items-center">
          {row.getValue("description") || "—"}
        </div>
      ),
    },

    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Created" />
      ),
      cell: ({ row }) => {
        const createdAt = row.getValue("createdAt") as string;
        return (
          <span className="text-muted-foreground text-sm">
            {new Date(createdAt).toLocaleDateString()}
          </span>
        );
      },
    },
  ];
}
