import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { ThemeSwitcher } from "./components/theme-switcher";
import GlobalSearch from "./components/global-search";
import { HeaderMenubar } from "./components/menu-bar";
import { HeaderNavUser } from "./components/header-nav-user";

export function Header() {
  return (
    <header className="bg-background sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between gap-2 border-b">
      <div className="flex items-center gap-2 px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        {/* <HeaderMenubar /> */}
      </div>

      <div className="flex items-center gap-2 px-4">
        <div className="hidden md:flex">
          <GlobalSearch />
        </div>
        <ThemeSwitcher />
        <HeaderNavUser />
      </div>
    </header>
  );
}
