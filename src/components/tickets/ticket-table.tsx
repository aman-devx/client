"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PriorityBadge } from "./priority-badge";
import { categoryLabel } from "@/lib/constants";
import { formatDate, formatTicketId, titleCase } from "@/lib/utils";
import type { Ticket } from "@/types/ticket.types";

export function TicketTable({ tickets, canEdit = true }: { tickets: Ticket[]; canEdit?: boolean }) {
  return (
    <Table>
      <THead>
        <TR>
          <TH>Ticket ID</TH>
          <TH>Title</TH>
          <TH>Category</TH>
          <TH>Priority</TH>
          <TH>Status</TH>
          <TH>Assigned To</TH>
          <TH>Created</TH>
          {canEdit ? <TH>Actions</TH> : null}
        </TR>
      </THead>
      <TBody>
        {tickets.map((ticket) => (
          <TR key={ticket.id}>
            <TD className="font-mono text-xs text-zinc-500">{formatTicketId(ticket.id)}</TD>
            <TD>
              <Link href={`/tickets/${ticket.id}`} className="font-semibold text-sky-600 hover:underline">
                {ticket.title}
              </Link>
            </TD>
            <TD>
              <span className="font-medium text-[#0369a1]">
                {categoryLabel(ticket.tags.find((t) => !t.startsWith("attach:") && !t.includes(":")) || "general")}
              </span>
            </TD>
            <TD><PriorityBadge priority={ticket.priority} /></TD>
            <TD><Badge value={titleCase(ticket.status)} /></TD>
            <TD>{ticket.assignedAgent?.name || "Unassigned"}</TD>
            <TD className="text-zinc-500">{formatDate(ticket.createdAt)}</TD>
            {canEdit ? (
              <TD>
                <Link href={`/tickets/${ticket.id}`} className="inline-flex rounded-lg bg-amber-100 p-2 text-amber-800 hover:bg-amber-200">
                  <Pencil className="h-4 w-4" />
                </Link>
              </TD>
            ) : null}
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
