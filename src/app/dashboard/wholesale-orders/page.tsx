import { Page } from "@/components/elements/page-title";

import { WholesaleOrderTable } from "./components/wholesale-order-table";

export default function WholesaleOrdersPage() {
  const breadcrumbs = [
    { href: "/dashboard", title: "Dashboard" },
    { href: "/dashboard/wholesale-orders", title: "Wholesale Orders" },
  ];

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Page.Title>Bulk Order Requests</Page.Title>
          <Page.Breadcrumbs breadcrumbs={breadcrumbs} />
        </div>
      </div>
      <WholesaleOrderTable />
    </>
  );
}

