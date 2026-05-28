import { api } from "@/lib/axios";
import type { ApiItem, ApiList } from "@/types/api.types";
import type { Ticket, TicketCreateInput, TicketFilters } from "@/types/ticket.types";

function toQuery(filters: TicketFilters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  return params.toString();
}

export const ticketService = {
  list(filters?: TicketFilters) {
    const query = toQuery(filters);
    return api<ApiList<Ticket>>(`/api/tickets${query ? `?${query}` : ""}`);
  },
  get(id: string) {
    return api<ApiItem<Ticket>>(`/api/tickets/${id}`);
  },
  create(input: TicketCreateInput) {
    return api<ApiItem<Ticket>>("/api/tickets", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updateStatus(id: string, status: string, changedBy?: string | null, notify = true) {
    return api<ApiItem<Ticket>>(`/api/tickets/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, changedBy, notify }),
    });
  },
  assign(id: string, assignedAgentId: string | null, notify = true) {
    return api<ApiItem<Ticket>>(`/api/tickets/${id}/assign`, {
      method: "PATCH",
      body: JSON.stringify({ assignedAgentId, notify }),
    });
  },
  addComment(id: string, body: string, authorId?: string | null, internal = true, notify = true) {
    return api<ApiItem<Ticket>>(`/api/tickets/${id}/comments`, {
      method: "POST",
      body: JSON.stringify({ body, authorId, internal, notify }),
    });
  },
  sendEmail(id: string, subject: string, body: string) {
    return api<ApiItem<{ sent: boolean }>>(`/api/tickets/${id}/send-email`, {
      method: "POST",
      body: JSON.stringify({ subject, body }),
    });
  },
  sendResolve(id: string, subject: string, body: string, changedBy?: string | null, markResolved = true) {
    return api<ApiItem<{ sent: boolean; ticket: Ticket; email?: { success?: boolean; error?: string } }>>(`/api/tickets/${id}/send-resolve`, {
      method: "POST",
      body: JSON.stringify({ subject, body, changedBy, markResolved }),
    });
  },
};
