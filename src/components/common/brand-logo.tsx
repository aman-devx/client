import { Headphones } from "lucide-react";
import { cx } from "@/lib/utils";

export function BrandLogo({
  compact = false,
  light = false,
  className,
}: {
  compact?: boolean;
  light?: boolean;
  className?: string;
}) {
  return (
    <div className={cx("flex items-center gap-3", className)}>
      <div
        className={cx(
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-md",
          compact ? "h-9 w-9" : "h-10 w-10",
          light ? "bg-gradient-to-br from-sky-400 to-cyan-300" : "bg-gradient-to-br from-[#0ea5e9] to-[#0369a1]",
        )}
      >
        <Headphones className={cx("text-white", compact ? "h-4 w-4" : "h-5 w-5")} strokeWidth={2.5} />
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#1e3a5f]" />
      </div>
      {!compact ? (
        <div className="min-w-0 leading-tight">
          <span className={cx("block font-bold tracking-tight", light ? "text-white" : "text-slate-900")}>
            HelpDesk
            <span className={light ? "text-sky-300" : "text-[#0369a1]"}> Pro</span>
          </span>
          <span className={cx("text-[10px] font-medium uppercase tracking-widest", light ? "text-sky-200/80" : "text-slate-500")}>
            Support Suite
          </span>
        </div>
      ) : null}
    </div>
  );
}
