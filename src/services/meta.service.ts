import { api } from "@/lib/axios";
import type { Meta } from "@/types/api.types";

export const metaService = {
  get() {
    return api<Meta>("/api/meta");
  },
};
