import type { TicketFilters } from "@/types/ticket.types";

export const defaultTicketFilters: TicketFilters = {
  search: "",
  status: "",
  priority: "",
  assignedAgentId: "",
  customerId: "",
  category: "",
};
