import { api } from "@/lib/axios";
import type { Meta } from "@/types/api.types";

export const customerService = {
  async list() {
    const meta = await api<Meta>("/api/meta");
    return meta.customers;
  },
};
