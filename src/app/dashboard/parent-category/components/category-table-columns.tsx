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

export function CategoryTableColumns(): ColumnDef<IExperiment>[] {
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

    // {
    //   accessorKey: "isActive",
    //   header: ({ column }) => (
    //     <DataTableColumnHeader column={column} title="isActive" />
    //   ),
    //   cell: ({ row }) => {
    //     const status =
    //       row.getValue("isActive") === true ? "Active" : "Inactive";
    //     return (
    //       <>
    //         {status === "Active" ? (
    //           <Badge className="bg-green-500">{status}</Badge>
    //         ) : (
    //           <Badge variant="destructive">{status}</Badge>
    //         )}
    //       </>
    //     );
    //   },
    //   filterFn: (row, id, value) => {
    //     return Array.isArray(value) && value.includes(row.getValue(id));
    //   },
    // },
  ];
}
