"use client";

export type Role = "admin" | "agent" | "user";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  password?: string;
  agentId?: string;
  customerId?: string;
};

const AUTH_KEY = "support-auth-user";
const USERS_KEY = "support-registered-users";

export const demoUsers: AuthUser[] = [
  { id: "admin1", name: "admin1", email: "admin@test.com", password: "admin123", role: "admin" },
  { id: "usr_ella", name: "support_agent", email: "agent@test.com", password: "agent123", role: "agent", agentId: "usr_ella" },
  { id: "user1", name: "user1", email: "user@test.com", password: "user123", role: "user", customerId: "cus_orbit" },
];

function readRegistered(): AuthUser[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function writeRegistered(users: AuthUser[]) {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getAllUsers(): AuthUser[] {
  return [...demoUsers, ...readRegistered()];
}

export function registerUser(input: Omit<AuthUser, "id" | "role"> & { password: string }) {
  const exists = getAllUsers().some((u) => u.email.toLowerCase() === input.email.toLowerCase());
  if (exists) throw new Error("Email is already registered");
  const user: AuthUser = {
    id: `usr_${Date.now()}`,
    name: input.name,
    email: input.email,
    password: input.password,
    role: "user",
    customerId: "cus_nova",
  };
  writeRegistered([...readRegistered(), user]);
  return user;
}

export function authenticate(email: string, password: string): AuthUser | null {
  const user = getAllUsers().find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
  );
  if (!user) return null;
  const { password: _, ...safe } = user;
  return safe;
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(AUTH_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function storeUser(user: AuthUser) {
  const { password: _, ...safe } = user;
  window.localStorage.setItem(AUTH_KEY, JSON.stringify(safe));
}

export function clearUser() {
  window.localStorage.removeItem(AUTH_KEY);
}
