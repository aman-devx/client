"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Ticket, Users, UserCheck, Headphones, AlertCircle } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { SkeletonStatGrid } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { ticketService } from "@/services/ticket.service";
import { metaService } from "@/services/meta.service";
import { userService } from "@/services/user.service";
import type { Ticket as TicketType } from "@/types/ticket.types";

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}) {
  return (
    <div className={`stat-card stat-card-${accent}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
        </div>
        <div className="rounded-xl bg-slate-100 p-3 text-[#0369a1]">
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, isAdmin, isAgent } = useAuth();
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [userStats, setUserStats] = useState({ total: 0, active: 0, admins: 0, agents: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [ticketRes, meta] = await Promise.all([ticketService.list({}), metaService.get()]);
        let data = ticketRes.data;
        if (user?.role === "user" && user.customerId) {
          data = data.filter((t) => t.customerId === user.customerId);
        }
        if (user?.role === "agent" && user.agentId) {
          data = data.filter((t) => t.assignedAgentId === user.agentId);
        }
        setTickets(data);

        if (isAdmin) {
          try {
            const usersRes = await userService.list();
            const users = usersRes.data;
            setUserStats({
              total: users.length,
              active: users.filter((u) => u.status === "active").length,
              admins: users.filter((u) => u.role === "admin").length,
              agents: users.filter((u) => u.role === "agent").length,
            });
          } catch {
            setUserStats({ total: 0, active: 0, admins: 0, agents: meta.agents.length });
          }
        }
      } finally {
        setLoading(false);
      }
    }
    if (user) load();
  }, [user, isAdmin]);

  const stats = useMemo(
    () => ({
      total: tickets.length,
      open: tickets.filter((t) => t.status === "open").length,
      pending: tickets.filter((t) => t.status === "pending").length,
      resolved: tickets.filter((t) => t.status === "resolved").length,
      unassigned: tickets.filter((t) => !t.assignedAgentId).length,
    }),
    [tickets],
  );

  return (
    <DashboardLayout title="Dashboard">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-slate-600">
          {isAdmin ? "Overview of your help desk operations" : isAgent ? "Your assigned workload" : "Track your support requests"}
        </p>
        <Link href="/tickets/create">
          <Button variant="success">
            <Plus className="h-4 w-4" /> Create Ticket
          </Button>
        </Link>
      </div>

      {loading ? (
        <>
          {isAdmin ? (
            <>
              <h2 className="mb-3 text-sm font-bold uppercase text-slate-500">User statistics</h2>
              <SkeletonStatGrid count={4} />
              <h2 className="mb-8 mt-8 text-sm font-bold uppercase text-slate-500">Ticket statistics</h2>
            </>
          ) : null}
          <SkeletonStatGrid count={isAdmin ? 5 : 4} />
        </>
      ) : isAdmin ? (
        <>
          <h2 className="mb-3 text-sm font-bold uppercase text-slate-500">User statistics</h2>
          <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Users" value={userStats.total} icon={Users} accent="blue" />
            <StatCard label="Active Users" value={userStats.active} icon={UserCheck} accent="green" />
            <StatCard label="Admin Users" value={userStats.admins} icon={Users} accent="red" />
            <StatCard label="Agent Users" value={userStats.agents} icon={Headphones} accent="blue" />
          </div>
          <h2 className="mb-3 text-sm font-bold uppercase text-slate-500">Ticket statistics</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Total Tickets" value={stats.total} icon={Ticket} accent="slate" />
            <StatCard label="Open Tickets" value={stats.open} icon={AlertCircle} accent="blue" />
            <StatCard label="Pending" value={stats.pending} icon={Ticket} accent="yellow" />
            <StatCard label="Resolved" value={stats.resolved} icon={Ticket} accent="green" />
            <StatCard label="Unassigned" value={stats.unassigned} icon={Headphones} accent="purple" />
          </div>
        </>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="My Tickets" value={stats.total} icon={Ticket} accent="blue" />
          <StatCard label="Open" value={stats.open} icon={AlertCircle} accent="blue" />
          <StatCard label="Pending" value={stats.pending} icon={Ticket} accent="yellow" />
          <StatCard label="Resolved" value={stats.resolved} icon={Ticket} accent="green" />
        </div>
      )}

      <div className="mt-8">
        <Link href="/tickets" className="text-sm font-semibold text-[#0369a1] hover:underline">
          View all tickets →
        </Link>
      </div>
    </DashboardLayout>
  );
}
