"use client";

import { useCallback, useEffect, useState } from "react";
import { ticketService } from "@/services/ticket.service";
import type { Ticket, TicketFilters } from "@/types/ticket.types";

export function useTickets(filters: TicketFilters = {}) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const result = await ticketService.list(filters);
      setTickets(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load tickets");
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    load();
  }, [load]);

  return { tickets, setTickets, loading, error, reload: load };
}
