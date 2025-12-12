import { create } from "zustand";
import { devtools, persist, createJSONStorage } from "zustand/middleware";

export type AuthUser = {
  _id: string;
  firstname: string;
  lastname: string;
  email: string;
  user_role: string;
  phone: string;
  avatar: string;
};

export type AuthStore = {
  user: AuthUser | null;
  setUser: (user: AuthUser) => void;
  logout: () => void;
};

const initialState = {
  userInfo:
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") as string)
      : null,
};

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set) => ({
        user: initialState.userInfo,
        setUser: (user) => set({ user }),
        logout: () => set({ user: null }),
      }),
      {
        name: "userInfo",
        storage: createJSONStorage(() => localStorage),
      },
    ),
  ),
);
