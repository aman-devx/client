"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Zap, Users } from "lucide-react";
import { BrandLogo } from "@/components/common/brand-logo";
import { useAuth } from "@/hooks/useAuth";
import { Spinner } from "@/components/ui/spinner";

export default function LandingPage() {
  const router = useRouter();
  const { user, ready } = useAuth();

  useEffect(() => {
    if (ready && user) router.replace("/dashboard");
  }, [ready, user, router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc]">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (user) return null;

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <Link href="/login?mode=register" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
              Register
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-[#0369a1] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#075985]"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#0369a1]">Professional support platform</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
            Help desk ticketing with AI-powered workflows
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            Manage tickets across admin, agent, and customer roles. Automated email notifications, Groq AI insights, and a clean dashboard built for production teams.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/login"
              className="inline-flex items-center rounded-lg bg-[#0369a1] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#075985]"
            >
              Login to dashboard
            </Link>
            <Link
              href="/login?mode=register"
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Create account
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          {[
            { icon: Shield, title: "Role-based access", text: "Admin, agent, and user portals with tailored permissions." },
            { icon: Zap, title: "AI assistance", text: "Improve tickets, generate insights, and draft customer emails." },
            { icon: Users, title: "User management", text: "Full admin CRUD with email notifications on every action." },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#0369a1]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
