"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import Cookies from "js-cookie";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  token: string | null;
  isHydrated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  setHydrated: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isHydrated: false,

      setAuth: (user, token) => {
        Cookies.set("token", token, { expires: 7, sameSite: "lax" });
        Cookies.set("role", user.role, { expires: 7, sameSite: "lax" });
        set({ user, token });
      },

      logout: () => {
        Cookies.remove("token");
        Cookies.remove("role");
        set({ user: null, token: null });
      },

      setHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: "rentnest-auth",
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);
