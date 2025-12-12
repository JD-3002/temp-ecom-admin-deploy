"use client";
import { DataTableColumnHeader } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
export type IPayload = {
  _id: string;
  avatar: string;
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  // status: number;
  userRole: string; // <-- backend field
};
export function UsersTableColumns(): ColumnDef<IPayload>[] {
  return [
    {
      accessorKey: "firstname",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="First Name" />
      ),
      cell: ({ row }) => (
        <div className="max-w-[31.25rem] truncate font-medium">
          {row.getValue("firstname")}
        </div>
      ),
    },
    {
      accessorKey: "lastname",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Last Name" />
      ),
      cell: ({ row }) => (
        <div className="max-w-[31.25rem] truncate font-medium">
          {row.getValue("lastname")}
        </div>
      ),
    },
    {
      accessorKey: "email",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Email" />
      ),
      cell: ({ row }) => (
        <div className="max-w-[31.25rem] truncate font-medium">
          {row.getValue("email")}
        </div>
      ),
    },
    // {
    //   accessorKey: "phone",
    //   header: ({ column }) => (
    //     <DataTableColumnHeader column={column} title="Mobile Number" />
    //   ),
    //   cell: ({ row }) => (
    //     <div className="max-w-[31.25rem] truncate font-medium">
    //       {row.getValue("phone")}
    //     </div>
    //   ),
    // },
    // :key: Column id matches the filter id ("user_role")
    {
      id: "userRole",
      accessorKey: "userRole",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Role" />
      ),
      cell: ({ row }) => (
        <div className="flex w-[6.25rem] items-center">
          <span className="capitalize">{row.getValue("userRole")}</span>
        </div>
      ),
    },
    // status column intentionally omitted
  ];
}
