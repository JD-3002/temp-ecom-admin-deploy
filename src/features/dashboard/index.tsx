import * as React from "react";
import { DataCard } from "./components/data-card";
import dashboardData from "@/data/dashboard-data";
import { DataSalesDetails } from "./components/data-sales-details";
import { DataDetailsTable } from "./components/data-details-table";
import { DataRevenueGraph } from "./components/data-revenue-graph";

export function Dashboard() {
  return (
    <>
      <div className="grid auto-rows-min gap-4 md:grid-cols-4">
        {/* Data Cards */}
        <DataCard data={dashboardData as never} />
      </div>

      <div className="py-4">
        <DataSalesDetails />
      </div>

      <div className="py-4">
        <DataDetailsTable />
      </div>

      <div className="py-4">
        <DataRevenueGraph />
      </div>
    </>
  );
}
