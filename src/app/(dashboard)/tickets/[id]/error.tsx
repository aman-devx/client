"use client";

import { ErrorState } from "@/components/common/error-state";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export default function TicketDetailError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <DashboardLayout title="Ticket">
      <ErrorState message={error.message} onRetry={reset} />
    </DashboardLayout>
  );
}
