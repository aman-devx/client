"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { LoadingState } from "@/components/common/loading-state";
import { agentService } from "@/services/agent.service";
import type { Agent } from "@/types/agent.types";
import { titleCase } from "@/lib/utils";

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    agentService.list().then(setAgents).finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Agents">
      {loading ? <LoadingState /> : (
        <Table>
          <THead>
            <TR>
              <TH>Name</TH>
              <TH>Email</TH>
              <TH>Role</TH>
              <TH>Status</TH>
            </TR>
          </THead>
          <TBody>
            {agents.map((agent) => (
              <TR key={agent.id}>
                <TD className="font-semibold">{agent.name}</TD>
                <TD>{agent.email}</TD>
                <TD><Badge value={titleCase(agent.role)} /></TD>
                <TD>{agent.active ? "Active" : "Inactive"}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </DashboardLayout>
  );
}
