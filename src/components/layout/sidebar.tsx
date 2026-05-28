"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Ticket, Users, UserCircle, LogOut, PlusCircle, X } from "lucide-react";
import { BrandLogo } from "@/components/common/brand-logo";
import { useAuth } from "@/hooks/useAuth";
import { cx } from "@/lib/utils";
import type { UserRole } from "@/types/user.types";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  match?: (path: string) => boolean;
};

const nav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "agent", "user"], match: (p) => p === "/dashboard" },
  { href: "/tickets", label: "My Tickets", icon: Ticket, roles: ["user", "agent"], match: (p) => p === "/tickets" || (p.startsWith("/tickets/") && !p.includes("/create")) },
  { href: "/tickets", label: "All Tickets", icon: Ticket, roles: ["admin"], match: (p) => p === "/tickets" || (p.startsWith("/tickets/") && !p.includes("/create")) },
  { href: "/users", label: "User Management", icon: Users, roles: ["admin"], match: (p) => p.startsWith("/users") },
  { href: "/tickets/create", label: "Create Ticket", icon: PlusCircle, roles: ["user", "agent", "admin"], match: (p) => p === "/tickets/create" },
];

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const items = nav.filter((item) => user && item.roles.includes(user.role));

  return (
    <aside className="flex h-full w-64 flex-col bg-[#1e3a5f] text-white shadow-xl">
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <BrandLogo light />
        {onClose ? (
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 hover:bg-white/10 lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        ) : null}
      </div>

      {user ? (
        <div className="border-b border-white/10 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-sm font-bold">{user.name.charAt(0).toUpperCase()}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{user.name}</p>
              <span className="mt-0.5 inline-block rounded bg-[#0ea5e9] px-2 py-0.5 text-[10px] font-bold uppercase">{user.role}</span>
            </div>
          </div>
        </div>
      ) : null}

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {items.map((item) => {
          const active = item.match ? item.match(pathname) : pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={`${item.href}-${item.label}`}
              href={item.href}
              onClick={onClose}
              className={cx(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-[#0ea5e9] text-white shadow-sm" : "text-slate-200 hover:bg-[#2a4a73] hover:text-white",
              )}
            >
              <Icon className="h-5 w-5 shrink-0 opacity-90" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-0.5 border-t border-white/10 p-3">
        <Link href="/account" onClick={onClose} className={cx("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-[#2a4a73] hover:text-white", pathname === "/account" && "bg-[#2a4a73] text-white")}>
          <UserCircle className="h-5 w-5" />
          <span>My Account</span>
        </Link>
        <button type="button" onClick={() => { onClose?.(); logout(); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-500/20">
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
