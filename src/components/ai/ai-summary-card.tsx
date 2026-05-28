"use client";

import { AiConfidence } from "./ai-confidence";
import { AiRegenerateButton } from "./ai-regenerate-button";
import { SentimentBadge } from "./sentiment-badge";
import { PriorityBadge } from "@/components/tickets/priority-badge";
import { formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import type { AiInsight } from "@/types/ai.types";

export function AiSummaryCard({
  insight,
  onRegenerate,
  onEdit,
  loading,
}: {
  insight: AiInsight | null;
  onRegenerate: () => void;
  onEdit: () => void;
  loading?: boolean;
}) {
  if (loading && !insight) {
    return (
      <div className="rounded-xl border border-sky-200 bg-white p-5 shadow-sm space-y-3">
        <Skeleton className="h-4 w-28" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  if (!insight) {
    return (
      <div className="rounded-xl border border-dashed border-sky-200 bg-sky-50/50 p-8 text-center">
        <p className="text-sm text-slate-600">No AI insight yet. Generate one for recommendations.</p>
        <div className="mt-4">
          <AiRegenerateButton loading={loading} onClick={onRegenerate} />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">AI Insight</h3>
        <AiRegenerateButton loading={loading} onClick={onRegenerate} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <PriorityBadge priority={insight.suggestedPriority} />
        <SentimentBadge sentiment={insight.sentiment} />
        <AiConfidence value={insight.confidence} />
      </div>
      <p className="mt-4 text-sm leading-relaxed text-slate-700">{insight.summary}</p>
      <p className="mt-3 text-sm font-semibold text-slate-900">Next action</p>
      <p className="mt-1 text-sm text-slate-600">{insight.nextAction}</p>
      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <span>{insight.model} · {formatDate(insight.createdAt)}</span>
        <button type="button" onClick={onEdit} className="cursor-pointer font-semibold text-[#0369a1] hover:underline">
          Edit output
        </button>
      </div>
    </div>
  );
}
