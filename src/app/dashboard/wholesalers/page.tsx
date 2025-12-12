import { Page } from "@/components/elements/page-title";
import { UsersTable } from "./_components/users-table";
import { UsersPageAction } from "./_components/users-page-action";

const breadcrumbs = [
  {
    href: "/dashboard",
    title: "Dashboard",
  },
  {
    href: "/dashboard/wholesalers",
    title: "Wholesalers",
  },
];

export default function UsersPage() {
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Page.Title>Wholesalers</Page.Title>
          <Page.Breadcrumbs breadcrumbs={breadcrumbs} />
        </div>

        {/* Actions */}
        <div>
          <UsersPageAction />
        </div>
      </div>

      <UsersTable />
    </>
  );
}
