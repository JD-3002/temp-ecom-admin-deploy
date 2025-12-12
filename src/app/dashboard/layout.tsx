import Layout from "@/components/layout";
import { AuthProvider, ModalProvider } from "@/components/provider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <div className="flex h-screen flex-col">
        <Layout>{children}</Layout>
        <ModalProvider />
      </div>
    </AuthProvider>
  );
}
