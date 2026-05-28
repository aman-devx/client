import { api } from "@/lib/axios";
import type { ApiItem } from "@/types/api.types";
import type { AiInsight } from "@/types/ai.types";
import type { Ticket } from "@/types/ticket.types";

export const aiService = {
  improve(field: "title" | "description", text: string, context?: string) {
    return api<ApiItem<{ text: string }>>("/api/ai/improve", {
      method: "POST",
      body: JSON.stringify({ field, text, context }),
    });
  },
  emailDraft(ticketId: string) {
    return api<ApiItem<{ subject: string; body: string }>>(`/api/ai/email-draft/${ticketId}`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  },
  regenerateSummary(ticketId: string, generatedBy?: string | null) {
    return api<ApiItem<Ticket>>(`/api/tickets/${ticketId}/ai-summary`, {
      method: "POST",
      body: JSON.stringify({ generatedBy }),
    });
  },
  updateInsight(id: string, payload: Partial<AiInsight>) {
    return api<ApiItem<Ticket>>(`/api/ai-insights/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  resolveDraft(ticketId: string, agentName?: string) {
    return api<ApiItem<{ subject: string; body: string }>>(`/api/ai-insights/resolve-draft/${ticketId}`, {
      method: "POST",
      body: JSON.stringify({ agentName }),
    });
  },
};
