"use client";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import useStore from "@/lib/store";
import { AuthStore, useAuthStore } from "@/lib/store/auth";
import { NavUser } from "../../components/nav-user";

export function HeaderNavUser() {
  const authUser = useStore(useAuthStore, (state) => state);
  const user = authUser?.user;

  return (
    <NavUser authUser={authUser as AuthStore}>
      <Button variant="ghost" className="relative h-8 w-8 rounded-full">
        <Avatar className="h-8 w-8">
          <AvatarImage
            src={user?.avatar ?? ""}
            alt={`${user?.firstname ?? ""} ${user?.lastname ?? ""}`}
          />
          <AvatarFallback>{user?.firstname?.[0]}</AvatarFallback>
        </Avatar>
      </Button>
    </NavUser>
  );
}
