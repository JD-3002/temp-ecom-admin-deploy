import { Page } from "@/components/elements/page-title";
import { UserForm } from "./_components/user-form";
import { UserFormAction } from "./_components/user-form-action";

export default function UserFormPage() {
  const breadcrumbs = [
    {
      href: "/dashboard",
      title: "Dashboard",
    },
    {
      href: "/dashboard/wholesalers",
      title: "Wholesalers",
    },
    {
      href: "/dashboard/wholesalers/form",
      title: "Add Wholesaler",
    },
  ];

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Page.Title>Add Wholesaler</Page.Title>
          <Page.Breadcrumbs breadcrumbs={breadcrumbs} />
        </div>

        {/* Actions */}
      <div className="flex items-center gap-2">
        <UserFormAction />
      </div>
    </div>

      <UserForm />
    </>
  );
}
