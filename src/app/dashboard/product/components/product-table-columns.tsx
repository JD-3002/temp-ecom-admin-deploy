import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";

export interface IGameSettings {
  max_stamina: number;
  no_of_rounds: number;
  no_of_turns: number;
  off_trajectory_dome_size: number;
  reaction_sphere_size: number;
  room_sphere_size: number;
  spawn_arc_angle: {
    horizontal: number;
    vertical: number;
  };
  spawn_dome_size: number;
  swap_controls_each_round: boolean;
}

export interface IExperiment {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  game_settings: IGameSettings;
  reference: string;
  rounds: any[]; // You can define a more specific type for rounds if needed
}

export function ProductTableColumns(): ColumnDef<IExperiment>[] {
  return [
    {
      accessorKey: "title",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Title" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex w-[6.25rem] items-center">
            {row.getValue("title")}
          </div>
        );
      },
      filterFn: (row, id, value) => {
        return Array.isArray(value) && value.includes(row.getValue(id));
      },
    },

    {
      accessorKey: "price",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Price" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex w-[6.25rem] items-center">
            {row.getValue("price")}
          </div>
        );
      },
    },

    {
      accessorKey: "discountPrice",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Discounted Price" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex w-[6.25rem] items-center">
            {row.getValue("discountPrice")}
          </div>
        );
      },
    },

    {
      accessorKey: "quantity",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Quantity" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex w-[4rem] items-center justify-center">
            {row.getValue("quantity")}
          </div>
        );
      },
    },

    // Game Settings Columns
    {
      accessorKey: "wholesalePrice",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Wholesale Price" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex w-[5rem] items-center justify-center">
            {row.getValue("wholesalePrice")}
          </div>
        );
      },
    },
    {
      accessorKey: "wholesaleOrderQuantity",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Wholesale Qty" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex w-[4rem] items-center justify-center">
            {row.getValue("wholesaleOrderQuantity")}
          </div>
        );
      },
    },
    {
      accessorKey: "unitsPerCarton",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Units/Carton" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex w-[4rem] items-center justify-center">
            {row.getValue("unitsPerCarton")}
          </div>
        );
      },
    },
    // {
    //   accessorKey: "summary",
    //   header: ({ column }) => (
    //     <DataTableColumnHeader column={column} title="Summary" />
    //   ),
    //   cell: ({ row }) => {
    //     return (
    //       <div className="flex w-[4rem] items-center justify-center">
    //         {row.getValue("summary")}
    //       </div>
    //     );
    //   },
    // },

    {
      accessorKey: "inStock",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Stock" />
      ),
      cell: ({ row }) => {
        const status =
          row.getValue("inStock") === true ? "In Stock" : "Out Of Stock";
        return (
          <>
            {status === "In Stock" ? (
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
