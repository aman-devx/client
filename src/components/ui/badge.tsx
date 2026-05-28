import { cx } from "@/lib/utils";

const styles: Record<string, string> = {
  open: "bg-sky-100 text-sky-800 ring-sky-200 dark:bg-sky-950 dark:text-sky-300",
  pending: "bg-violet-100 text-violet-800 ring-violet-200 dark:bg-violet-950 dark:text-violet-300",
  "in progress": "bg-amber-100 text-amber-800 ring-amber-200 dark:bg-amber-950 dark:text-amber-300",
  resolved: "bg-emerald-100 text-emerald-800 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-300",
  closed: "bg-zinc-100 text-zinc-700 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300",
  low: "bg-zinc-100 text-zinc-700 ring-zinc-200",
  medium: "bg-blue-100 text-blue-800 ring-blue-200",
  high: "bg-orange-100 text-orange-800 ring-orange-200",
  urgent: "bg-rose-100 text-rose-800 ring-rose-200",
  positive: "bg-emerald-100 text-emerald-800",
  neutral: "bg-zinc-100 text-zinc-700",
  frustrated: "bg-amber-100 text-amber-800",
  angry: "bg-rose-100 text-rose-800",
};

export function Badge({ value, className }: { value: string; className?: string }) {
  const key = value.toLowerCase();
  return (
    <span className={cx("inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ring-1 ring-inset", styles[key] || styles.neutral, className)}>
      {value}
    </span>
  );
}
