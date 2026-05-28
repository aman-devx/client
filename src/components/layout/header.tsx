"use client";

import { Menu } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function Header({ title, onMenuClick }: { title: string; onMenuClick?: () => void }) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 shadow-sm sm:px-6">
      <div className="flex items-center gap-3">
        {onMenuClick ? (
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        ) : null}
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{title}</h1>
      </div>
      {user ? (
        <p className="hidden text-sm text-slate-500 sm:block">
          Welcome, <span className="font-semibold text-slate-800">{user.name}</span>
        </p>
      ) : null}
    </header>
  );
}
