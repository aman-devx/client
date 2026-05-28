"use client";

import { useState } from "react";
import { Mail, Shield, User, KeyRound, CheckCircle2 } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SkeletonProfile } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { titleCase } from "@/lib/utils";
import { toast } from "@/lib/toast";

export default function AccountPage() {
  const { user, ready } = useAuth();
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [saving, setSaving] = useState(false);

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (passwords.next.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (passwords.next !== passwords.confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setSaving(true);
    try {
      toast.info("Password change requires admin update in User Management for this demo.");
      setPasswords({ current: "", next: "", confirm: "" });
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <DashboardLayout title="My Account">
        <SkeletonProfile />
      </DashboardLayout>
    );
  }

  if (!user) return null;

  return (
    <DashboardLayout title="My Account">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-[#1e3a5f] to-[#0369a1] px-6 py-8 text-white sm:px-8">
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-end">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/20 text-3xl font-bold shadow-lg ring-4 ring-white/30">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="text-center sm:text-left">
                <h2 className="text-2xl font-bold">{user.name}</h2>
                <p className="mt-1 text-sky-100">{user.email}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wide">
                  <Shield className="h-3.5 w-3.5" />
                  {user.role}
                </span>
              </div>
            </div>
          </div>
          <div className="grid gap-4 p-6 sm:grid-cols-3 sm:p-8">
            {[
              { icon: User, label: "Display name", value: user.name },
              { icon: Mail, label: "Email address", value: user.email },
              { icon: CheckCircle2, label: "Account status", value: "Active" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-sky-100 text-[#0369a1]">
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card-panel">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Security</h3>
              <p className="text-sm text-slate-500">Update your password to keep your account secure</p>
            </div>
          </div>
          <form className="space-y-4" onSubmit={changePassword}>
            <label className="block text-sm font-medium text-slate-700">
              Current password
              <PasswordInput className="mt-1" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} autoComplete="current-password" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                New password
                <PasswordInput className="mt-1" value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} autoComplete="new-password" />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Confirm password
                <PasswordInput className="mt-1" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} autoComplete="new-password" />
              </label>
            </div>
            <div className="flex justify-end border-t border-slate-100 pt-4">
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Update password"}</Button>
            </div>
          </form>
        </div>

        <div className="rounded-xl border border-sky-100 bg-sky-50/50 px-5 py-4 text-sm text-slate-600">
          Signed in as <strong className="text-slate-900">{titleCase(user.role)}</strong>. Contact your administrator to change role or email.
        </div>
      </div>
    </DashboardLayout>
  );
}
