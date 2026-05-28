import { ButtonHTMLAttributes } from "react";
import { cx } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost" | "success";
  size?: "sm" | "md" | "lg";
};

export function Button({ className, variant = "primary", size = "md", ...props }: ButtonProps) {
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369a1]/30 disabled:cursor-not-allowed disabled:opacity-60",
        size === "sm" && "min-h-9 px-3 text-xs",
        size === "md" && "min-h-10 px-4 text-sm",
        size === "lg" && "min-h-11 px-5 text-sm",
        variant === "primary" && "bg-[#0369a1] text-white shadow-sm hover:bg-[#075985]",
        variant === "success" && "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700",
        variant === "secondary" && "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50",
        variant === "danger" && "bg-rose-600 text-white hover:bg-rose-700",
        variant === "ghost" && "text-slate-600 hover:bg-slate-100",
        className,
      )}
      {...props}
    />
  );
}
