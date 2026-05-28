import { api } from "@/lib/axios";
import type { ApiItem, ApiList } from "@/types/api.types";
import type { AppUser, UserCreateInput, UserUpdateInput } from "@/types/user.types";

export const userService = {
  list() {
    return api<ApiList<AppUser>>("/api/users");
  },
  get(id: string) {
    return api<ApiItem<AppUser>>(`/api/users/${id}`);
  },
  create(input: UserCreateInput) {
    return api<ApiItem<AppUser>>("/api/users", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  update(id: string, input: UserUpdateInput) {
    return api<ApiItem<AppUser>>(`/api/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  remove(id: string) {
    return api<ApiItem<{ id: string }>>(`/api/users/${id}`, { method: "DELETE" });
  },
};
