import Link from "next/link";
import { Inbox, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 px-8 py-20 text-center shadow-sm">
      <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-blue-50 shadow-inner ring-1 ring-sky-100">
        <div className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-emerald-400 ring-4 ring-white" />
        <Inbox className="h-11 w-11 text-[#0369a1]" strokeWidth={1.5} />
      </div>
      <h3 className="text-xl font-bold text-slate-900">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">{description}</p>
      ) : null}
      {actionLabel && actionHref ? (
        <Link href={actionHref} className="mt-8">
          <Button variant="primary">
            <Plus className="h-4 w-4" />
            {actionLabel}
          </Button>
        </Link>
      ) : null}
    </div>
  );
}
