"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DropdownMenuContentProps } from "@radix-ui/react-dropdown-menu";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/elements/icon";
import { ConfirmModal } from "@/components/modal";
import { AuthStore } from "@/lib/store/auth";
import { useLogoutUser } from "@/lib/api/users/user";

interface NavUserProps {
  children: React.ReactNode;
  side?: DropdownMenuContentProps["side"];
  authUser?: AuthStore;
}

export function NavUser({ children, authUser, side = "bottom" }: NavUserProps) {
  const router = useRouter();
  const user = authUser?.user;

  const logout = useLogoutUser();

  const handleLogout = async () => {
    try {
      await logout.mutateAsync(undefined, {
        onSuccess: () => {
          toast.success("Logged out successfully");
          authUser?.logout();
          router.replace("/login");
        },
      });
    } catch (error) {
      console.error("Error logging out", error);
      toast.error("Error logging out");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
        side={side}
        align="end"
        sideOffset={4}
      >
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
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
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <ConfirmModal
          onConfirm={handleLogout}
          title="Are you sure you want to log out?"
          btnSubmitText="Logout"
        >
          <DropdownMenuItem
            role="button"
            onSelect={(e) => {
              e.preventDefault(); // Prevent the dropdown from closing
            }}
          >
            <div className="flex items-center gap-2">
              <Icon name={"LogOut"} />
              Log out
            </div>
          </DropdownMenuItem>
        </ConfirmModal>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
