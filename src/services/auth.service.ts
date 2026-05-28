import { api, clearToken, setToken } from "@/lib/axios";
import type { ApiItem } from "@/types/api.types";
import type { AppUser } from "@/types/user.types";

const USER_KEY = "support-auth-user";

export function storeAuth(user: AppUser, token: string) {
  setToken(token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getStoredAuth(): { user: AppUser; token: string } | null {
  const token = typeof window !== "undefined" ? window.localStorage.getItem("support-auth-token") : null;
  const raw = typeof window !== "undefined" ? window.localStorage.getItem(USER_KEY) : null;
  if (!token || !raw) return null;
  return { user: JSON.parse(raw), token };
}

export function clearAuth() {
  clearToken();
  window.localStorage.removeItem(USER_KEY);
}

export const authService = {
  async login(email: string, password: string) {
    const res = await api<ApiItem<{ user: AppUser; token: string }>>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    storeAuth(res.data.user, res.data.token);
    return res.data;
  },
  async register(name: string, email: string, password: string) {
    const res = await api<ApiItem<{ user: AppUser; token: string }>>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
    storeAuth(res.data.user, res.data.token);
    return res.data;
  },
  async me() {
    return api<ApiItem<AppUser>>("/api/auth/me");
  },
  logout() {
    clearAuth();
  },
};
