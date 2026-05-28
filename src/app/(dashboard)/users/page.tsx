"use client";

import { FormEvent, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { SkeletonTable } from "@/components/ui/skeleton";
import { Modal } from "@/components/ui/modal";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/common/error-state";
import { useAuth } from "@/hooks/useAuth";
import { userService } from "@/services/user.service";
import { toast } from "@/lib/toast";
import { titleCase } from "@/lib/utils";
import type { AppUser, UserCreateInput, UserRole, UserStatus } from "@/types/user.types";
import { useRouter } from "next/navigation";

const emptyForm: UserCreateInput = {
  name: "",
  email: "",
  password: "",
  role: "user",
  status: "active",
};

export default function UsersPage() {
  const { isAdmin, ready } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);
  const [form, setForm] = useState<UserCreateInput>(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (ready && !isAdmin) router.replace("/dashboard");
  }, [ready, isAdmin, router]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await userService.list();
      setUsers(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(user: AppUser) {
    setEditing(user);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
      status: user.status,
      agentId: user.agentId,
      customerId: user.customerId,
    });
    setModalOpen(true);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        const payload: Record<string, string> = {
          name: form.name,
          email: form.email,
          role: form.role,
          status: form.status || "active",
        };
        if (form.password) payload.password = form.password;
        await userService.update(editing.id, payload);
      } else {
        if (!form.password || form.password.length < 6) {
          throw new Error("Password must be at least 6 characters");
        }
        await userService.create(form);
      }
      setModalOpen(false);
      await load();
      toast.success(editing ? "User updated" : "User created");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Save failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function remove(user: AppUser) {
    if (!confirm(`Delete user ${user.name}?`)) return;
    try {
      await userService.remove(user.id);
      await load();
      toast.success("User deleted");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Delete failed";
      toast.error(msg);
    }
  }

  return (
    <DashboardLayout title="User Management">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">Create, update, and manage all system users. Email notifications are sent on account changes.</p>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add User
        </Button>
      </div>

      {error && !modalOpen ? <ErrorState message={error} onRetry={load} /> : null}
      {loading ? <SkeletonTable rows={8} /> : (
        <Table>
          <THead>
            <TR>
              <TH>Name</TH>
              <TH>Email</TH>
              <TH>Role</TH>
              <TH>Status</TH>
              <TH>Actions</TH>
            </TR>
          </THead>
          <TBody>
            {users.map((user) => (
              <TR key={user.id}>
                <TD className="font-semibold text-slate-900">{user.name}</TD>
                <TD>{user.email}</TD>
                <TD><Badge value={titleCase(user.role)} /></TD>
                <TD>
                  <span className={user.status === "active" ? "text-emerald-600 font-semibold" : "text-slate-400 font-semibold"}>
                    {titleCase(user.status)}
                  </span>
                </TD>
                <TD>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => openEdit(user)} className="rounded-lg bg-amber-50 p-2 text-amber-700 hover:bg-amber-100" aria-label="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => remove(user)} className="rounded-lg bg-rose-50 p-2 text-rose-700 hover:bg-rose-100" aria-label="Delete">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}

      {modalOpen ? (
        <Modal title={editing ? "Edit user" : "Create user"} onClose={() => setModalOpen(false)}>
          {error ? <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div> : null}
          <form className="space-y-4" onSubmit={submit}>
            <label className="block text-sm font-medium text-slate-700">
              Name
              <Input className="mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Email
              <Input type="email" className="mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Password {editing ? "(leave blank to keep)" : ""}
              <PasswordInput className="mt-1" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editing} minLength={6} autoComplete="new-password" />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Role
                <select className="field-select mt-1" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}>
                  <option value="user">User</option>
                  <option value="agent">Agent</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Status
                <select className="field-select mt-1" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as UserStatus })}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Update" : "Create"}</Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </DashboardLayout>
  );
}
