"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/lib/toast";
import { BrandLogo } from "@/components/common/brand-logo";

const DEMO = [
  { role: "Admin", email: "adgaman983@gmail.com", password: "admin123" },
  { role: "Agent", email: "aman.gupta.devv@gmail.com", password: "agent123" },
  { role: "User", email: "amanwebdevv@gmail.com", password: "user123" },
];

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register, user, ready } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  useEffect(() => {
    if (searchParams.get("mode") === "register") setMode("register");
  }, [searchParams]);

  useEffect(() => {
    if (ready && user) router.replace("/dashboard");
  }, [ready, user, router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
      } else {
        if (!form.name.trim()) throw new Error("Name is required");
        await register(form.name, form.email, form.password);
      }
      toast.success(mode === "login" ? "Welcome back!" : "Account created successfully");
      router.push("/dashboard");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc]">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (user) return null;

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <div className="hidden flex-1 flex-col justify-between bg-gradient-to-br from-[#1e3a5f] to-[#0369a1] p-12 text-white lg:flex">
        <BrandLogo light />
        <div>
          <h1 className="text-4xl font-bold leading-tight">Support tickets, smarter.</h1>
          <p className="mt-4 max-w-md text-sky-100">
            Role-based dashboards with AI assistance, email notifications, and professional ticketing workflows.
          </p>
        </div>
        <p className="text-sm text-sky-200/80">Use demo accounts on the right or register a new user account.</p>
      </div>

      <div className="flex flex-1 flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-6 inline-block text-sm font-medium text-[#0369a1] hover:underline">
            ← Back to home
          </Link>
          <h2 className="text-2xl font-bold text-slate-900">{mode === "login" ? "Sign in" : "Create account"}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {mode === "login" ? "Don't have an account? " : "Already registered? "}
            <button type="button" className="font-semibold text-[#0369a1]" onClick={() => setMode(mode === "login" ? "register" : "login")}>
              {mode === "login" ? "Register now" : "Sign in"}
            </button>
          </p>

          {error ? (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">
              {error}
            </div>
          ) : null}

          <form className="mt-6 space-y-4" onSubmit={submit}>
            {mode === "register" ? (
              <label className="block text-sm font-medium text-slate-700">
                Full name
                <Input className="mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </label>
            ) : null}
            <label className="block text-sm font-medium text-slate-700">
              Email
              <Input type="email" className="mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Password
              <PasswordInput className="mt-1" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} />
            </label>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
            </Button>
          </form>

          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Quick demo logins</p>
            <div className="mt-2 space-y-2">
              {DEMO.map((u) => (
                <button
                  key={u.email}
                  type="button"
                  className="block w-full rounded-lg border border-slate-200 px-3 py-2.5 text-left text-sm transition hover:border-[#0369a1] hover:bg-sky-50"
                  onClick={() => setForm({ name: u.role, email: u.email, password: u.password })}
                >
                  <span className="font-semibold text-slate-800">{u.role}</span>
                  <span className="text-slate-500"> — {u.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
