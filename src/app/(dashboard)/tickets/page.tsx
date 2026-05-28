"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { TicketFiltersBar } from "@/components/tickets/ticket-filters";
import { TicketTable } from "@/components/tickets/ticket-table";
import { SkeletonTable } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/error-state";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import { useTickets } from "@/hooks/useTickets";
import { metaService } from "@/services/meta.service";
import { defaultTicketFilters } from "@/store/ticket-store";
import type { TicketFilters } from "@/types/ticket.types";
import type { Meta } from "@/types/api.types";
import { useEffect } from "react";

export default function TicketsPage() {
  const { user, isAdmin, isAgent } = useAuth();
  const [filters, setFilters] = useState<TicketFilters>(defaultTicketFilters);
  const debounced = useDebounce(filters);
  const { tickets, loading, error, reload } = useTickets(debounced);
  const [meta, setMeta] = useState<Meta | null>(null);

  useEffect(() => {
    metaService.get().then(setMeta).catch(() => undefined);
  }, []);

  const visible = useMemo(() => {
    let list = tickets;
    if (user?.role === "user" && user.customerId) {
      list = list.filter((t) => t.customerId === user.customerId);
    }
    if (user?.role === "agent" && user.agentId) {
      list = list.filter((t) => t.assignedAgentId === user.agentId);
    }
    return list;
  }, [tickets, user]);

  const counts = useMemo(() => {
    const base = visible;
    return {
      all: base.length,
      open: base.filter((t) => t.status === "open").length,
      pending: base.filter((t) => t.status === "pending").length,
      resolved: base.filter((t) => t.status === "resolved").length,
      closed: base.filter((t) => t.status === "closed").length,
    };
  }, [visible]);

  return (
    <DashboardLayout title={isAdmin ? "All Tickets" : "My Tickets"}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full bg-slate-200 px-3 py-1.5 text-slate-800">All ({counts.all})</span>
          <span className="rounded-full bg-sky-100 px-3 py-1.5 text-sky-800">Open ({counts.open})</span>
          <span className="rounded-full bg-violet-100 px-3 py-1.5 text-violet-800">Pending ({counts.pending})</span>
          <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-emerald-800">Resolved ({counts.resolved})</span>
          <span className="rounded-full bg-zinc-200 px-3 py-1.5 text-zinc-700">Closed ({counts.closed})</span>
        </div>
        <Link href="/tickets/create">
          <Button variant="success">
            <Plus className="h-4 w-4" /> Create Ticket
          </Button>
        </Link>
      </div>

      {meta ? (
        <TicketFiltersBar
          filters={filters}
          onChange={setFilters}
          statuses={meta.statuses}
          priorities={meta.priorities}
          agents={meta.agents}
          showAgentFilter={isAdmin || isAgent}
        />
      ) : null}

      <div className="mt-5">
        {loading ? <SkeletonTable /> : null}
        {error ? <ErrorState message={error} onRetry={reload} /> : null}
        {!loading && !error && visible.length === 0 ? (
          <EmptyState
            title="No tickets yet"
            description="When you create support requests, they will appear here. Adjust filters or start a new ticket to get help from our team."
            actionLabel="Create ticket"
            actionHref="/tickets/create"
          />
        ) : null}
        {!loading && !error && visible.length > 0 ? <TicketTable tickets={visible} canEdit={!user || user.role !== "user"} /> : null}
      </div>

      <p className="mt-4 text-sm text-zinc-500">Showing {visible.length} ticket(s)</p>
    </DashboardLayout>
  );
}
