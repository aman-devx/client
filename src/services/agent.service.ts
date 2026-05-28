import { api } from "@/lib/axios";
import type { Meta } from "@/types/api.types";

export const agentService = {
  async list() {
    const meta = await api<Meta>("/api/meta");
    return meta.agents;
  },
};
