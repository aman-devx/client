import { cx } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cx("inline-block h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-sky-600", className)}
      aria-hidden
    />
  );
}
