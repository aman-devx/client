"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authService, clearAuth, getStoredAuth } from "@/services/auth.service";
import type { AppUser } from "@/types/user.types";

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<AppUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = getStoredAuth();
    if (stored) {
      setUser(stored.user);
      authService.me().then((res) => setUser(res.data)).catch(() => {
        clearAuth();
        setUser(null);
      });
    }
    setReady(true);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { user: loggedIn } = await authService.login(email, password);
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const { user: created } = await authService.register(name, email, password);
    setUser(created);
    return created;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    router.push("/login");
  }, [router]);

  return {
    user,
    ready,
    login,
    register,
    logout,
    isAdmin: user?.role === "admin",
    isAgent: user?.role === "agent",
    isUser: user?.role === "user",
  };
}
