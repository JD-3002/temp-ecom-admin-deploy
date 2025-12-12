"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon, IconProps } from "@/components/elements/icon";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

export interface NavMenuProps {
  items: {
    title: string;
    items: {
      title: string;
      url: string;
      icon: IconProps["name"];
      isActive?: boolean;
      items?: {
        title: string;
        url: string;
        isActive?: boolean;
      }[];
    }[];
  }[];
}

export function NavMenu({ items }: NavMenuProps) {
  const pathname = usePathname();

  return (
    <>
      {items.map((item, index) => (
        <SidebarGroup key={item.title ? item.title : index}>
          {!!item.title && item.title.length > 0 && (
            <SidebarGroupLabel>{item.title}</SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>
              {item.items.length > 0
                ? item.items.map((item) => (
                    <Collapsible
                      key={item.title}
                      asChild
                      defaultOpen={item.isActive}
                    >
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          asChild
                          tooltip={item.title}
                          isActive={pathname === item.url}
                        >
                          <Link href={item.url}>
                            <Icon name={item.icon} />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                        {item.items?.length ? (
                          <>
                            <CollapsibleTrigger asChild>
                              <SidebarMenuAction className="data-[state=open]:rotate-90">
                                <Icon name={"ChevronRight"} />
                                <span className="sr-only">Toggle</span>
                              </SidebarMenuAction>
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                              <SidebarMenuSub>
                                {item.items
                                  ?.sort((a, b) =>
                                    a.title.localeCompare(b.title),
                                  )
                                  .map((subItem) => (
                                    <SidebarMenuSubItem key={subItem.title}>
                                      <SidebarMenuSubButton
                                        isActive={pathname === subItem.url}
                                        asChild
                                      >
                                        <Link href={subItem.url}>
                                          <span>{subItem.title}</span>
                                        </Link>
                                      </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                  ))}
                              </SidebarMenuSub>
                            </CollapsibleContent>
                          </>
                        ) : null}
                      </SidebarMenuItem>
                    </Collapsible>
                  ))
                : null}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  );
}
