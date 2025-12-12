import { Page } from "@/components/elements/page-title";
import { UserForm } from "./_components/user-form";
import { UserFormAction } from "./_components/user-form-action";

interface UserFormPageProps {
  params: Promise<unknown>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function UserFormPage({
  searchParams,
}: UserFormPageProps) {
  const breadcrumbs = [
    {
      href: "/dashboard",
      title: "Dashboard",
    },
    {
      href: "/dashboard/users",
      title: "Users",
    },
    {
      href: "/dashboard/users/form",
      title: "Add User",
    },
  ];

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <Page.Title>Add User</Page.Title>
          <Page.Breadcrumbs breadcrumbs={breadcrumbs} />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <UserFormAction />
        </div>
      </div>

      <UserForm searchParams={await searchParams} />
    </>
  );
}
