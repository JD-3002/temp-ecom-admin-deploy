"use client";

import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/elements/logo";
import useStore from "@/lib/store";
import { AuthStore, useAuthStore } from "@/lib/store/auth";
import { NavUser } from "../components/nav-user";
import { NavMenu } from "./components/nav-menu";
import { NavItems } from "../components/nav-items";
import { Icon } from "@/components/elements/icon";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const authUser = useStore(useAuthStore, (state) => state);
  const user = authUser?.user;
  const { isMobile } = useSidebar();

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size={"lg"} asChild>
              <Link href="/dashboard">
                <div className="bg-sidebar text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <Logo onlyMark />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    Popaya&reg; Technologies
                  </span>
                  <span className="truncate text-xs">Enterprise</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMenu items={NavItems as never} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          authUser={authUser as AuthStore}
          side={isMobile ? "top" : "right"}
        >
          <SidebarMenuButton
            size="lg"
            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <Avatar className="h-8 w-8 rounded-lg">
              <AvatarImage
                src={user?.avatar}
                alt={`${user?.firstname} ${user?.lastname}`}
              />
              <AvatarFallback className="rounded-lg">
                {user?.firstname?.[0]}
              </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold">
                {user?.firstname} {user?.lastname}
              </span>
              <span className="truncate text-xs">{user?.email}</span>
            </div>
            <Icon name="ChevronsUpDown" className="ml-auto size-4" />
          </SidebarMenuButton>
        </NavUser>
      </SidebarFooter>
    </Sidebar>
  );
}
