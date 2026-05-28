export type UserRole = "admin" | "agent" | "user";
export type UserStatus = "active" | "inactive";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  agentId?: string | null;
  customerId?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type UserCreateInput = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  status?: UserStatus;
  agentId?: string | null;
  customerId?: string | null;
};

export type UserUpdateInput = Partial<UserCreateInput>;
