import type { Agent } from "./agent.types";
import type { AiInsight } from "./ai.types";
import type { Customer } from "./customer.types";

export type TicketStatus = "open" | "pending" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high" | "urgent";

export type Message = {
  id: string;
  ticketId: string;
  authorType: "agent" | "customer";
  authorId: string;
  body: string;
  internal: boolean;
  createdAt: string;
};

export type StatusHistory = {
  id: string;
  ticketId?: string;
  fromStatus: string | null;
  toStatus: string;
  changedBy: string | null;
  note: string;
  createdAt: string;
};

export type Ticket = {
  id: string;
  title: string;
  description: string;
  status: TicketStatus | string;
  priority: TicketPriority | string;
  customerId: string;
  assignedAgentId: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  customer: Customer | null;
  assignedAgent: Agent | null;
  messages: Message[];
  statusHistory: StatusHistory[];
  aiInsights: AiInsight[];
};

export type TicketFilters = {
  status?: string;
  priority?: string;
  assignedAgentId?: string;
  customerId?: string;
  category?: string;
  search?: string;
};

export type TicketCreateInput = {
  title: string;
  description: string;
  customerId: string;
  priority: string;
  assignedAgentId?: string;
  tags?: string[];
};
