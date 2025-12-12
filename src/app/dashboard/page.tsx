import { Dashboard } from "@/features/dashboard";
import { Page } from "@/components/elements/page-title";

export default function OverviewPage() {
  return (
    <div>
      <Page.Title>Overview</Page.Title>
      <Page.SubTitle>Welcome to the dashboard</Page.SubTitle>

      {/* <div className="grid auto-rows-min gap-4 md:grid-cols-3">
        <div className="aspect-video rounded-xl bg-muted/50" />
        <div className="aspect-video rounded-xl bg-muted/50" />
        <div className="aspect-video rounded-xl bg-muted/50" />
      </div> */}

      <Dashboard />
    </div>
  );
}
