import type { TCurrentUser } from "@/features/login";
import { create } from "zustand";

type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

type AuthState = {
  user: TCurrentUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;

  setLoading: () => void;
  setUser: (user: TCurrentUser) => void;
  clearAuth: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "idle",
  isAuthenticated: false,

  setLoading: () =>
    set({
      user: null,
      status: "loading",
      isAuthenticated: false,
    }),

  setUser: (user) =>
    set({
      user,
      status: "authenticated",
      isAuthenticated: true,
    }),

  clearAuth: () =>
    set({
      user: null,
      status: "unauthenticated",
      isAuthenticated: false,
    }),
}));
