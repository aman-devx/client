"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { LoadingState } from "@/components/common/loading-state";
import { customerService } from "@/services/customer.service";
import type { Customer } from "@/types/customer.types";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerService.list().then(setCustomers).finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Customers">
      {loading ? <LoadingState /> : (
        <Table>
          <THead>
            <TR>
              <TH>Company</TH>
              <TH>Contact</TH>
              <TH>Email</TH>
              <TH>Plan</TH>
            </TR>
          </THead>
          <TBody>
            {customers.map((c) => (
              <TR key={c.id}>
                <TD className="font-semibold">{c.company}</TD>
                <TD>{c.name}</TD>
                <TD>{c.email}</TD>
                <TD>{c.plan}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </DashboardLayout>
  );
}
