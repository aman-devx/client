import { isFilled, minLength } from "@/lib/validators";
import type { TicketCreateInput } from "@/types/ticket.types";

export function validateTicket(input: TicketCreateInput) {
  if (!isFilled(input.title)) return "Title is required";
  if (!minLength(input.description, 8)) return "Description should explain the issue";
  if (!input.customerId) return "Customer is required";
  return "";
}
