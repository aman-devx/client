"use client";

import { X } from "lucide-react";
import { SearchBar } from "@/components/common/search-bar";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/lib/constants";
import type { TicketFilters } from "@/types/ticket.types";
import type { Agent } from "@/types/agent.types";

export function TicketFiltersBar({
  filters,
  onChange,
  statuses,
  priorities,
  agents,
  showAgentFilter = true,
}: {
  filters: TicketFilters;
  onChange: (f: TicketFilters) => void;
  statuses: string[];
  priorities: string[];
  agents: Agent[];
  showAgentFilter?: boolean;
}) {
  function clear() {
    onChange({ search: "", status: "", priority: "", assignedAgentId: "", customerId: "", category: "" });
  }

  return (
    <div className="card-panel">
      <p className="mb-3 text-sm font-bold text-slate-700">Additional Filters</p>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <SearchBar value={filters.search || ""} onChange={(search) => onChange({ ...filters, search })} placeholder="Search tickets..." />
        <select
          className="field-select"
          value={filters.priority || ""}
          onChange={(e) => onChange({ ...filters, priority: e.target.value })}
          aria-label="Priority filter"
        >
          <option value="">All Priorities</option>
          {priorities.map((p) => (
            <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
          ))}
        </select>
        <select
          className="field-select"
          value={filters.category || ""}
          onChange={(e) => onChange({ ...filters, category: e.target.value })}
          aria-label="Category filter"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {showAgentFilter ? (
          <select
            className="field-select"
            value={filters.assignedAgentId || ""}
            onChange={(e) => onChange({ ...filters, assignedAgentId: e.target.value })}
            aria-label="Assigned agent filter"
          >
            <option value="">All Agents</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => onChange({ ...filters, status: filters.status === status ? "" : status })}
            className={`status-pill status-pill-${status} ${filters.status === status ? "ring-2 ring-[#0369a1] ring-offset-2" : ""}`}
          >
            {status.replace(/\b\w/g, (l) => l.toUpperCase())}
          </button>
        ))}
        <Button variant="ghost" size="sm" onClick={clear} className="ml-auto">
          <X className="h-4 w-4" /> Clear
        </Button>
      </div>
    </div>
  );
}
