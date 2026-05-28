"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Paperclip, Loader2 } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { AttachmentPreviewList } from "@/components/common/attachment-preview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { aiService } from "@/services/ai.service";
import { ticketService } from "@/services/ticket.service";
import { metaService } from "@/services/meta.service";
import { CATEGORIES } from "@/lib/constants";
import { improveTextLocally } from "@/lib/ai-fallback";
import { attachmentsToTags, filesToAttachments, type FileAttachment } from "@/lib/attachments";
import { toast } from "@/lib/toast";
import type { Meta } from "@/types/api.types";
import type { Agent } from "@/types/agent.types";

function pickAgent(agents: Agent[]) {
  return agents.find((a) => a.active)?.id || agents[0]?.id || null;
}

export default function CreateTicketPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiBusy, setAiBusy] = useState<"title" | "description" | null>(null);
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    categoryId: CATEGORIES[0]?.id || "account-access",
    priority: "medium",
    customerId: "",
  });

  useEffect(() => {
    metaService.get().then((m) => {
      setMeta(m);
      setForm((f) => ({
        ...f,
        customerId: user?.customerId || m.customers[0]?.id || "",
      }));
    });
  }, [user]);

  async function improve(field: "title" | "description") {
    const text = form[field];
    if (!text.trim()) {
      toast.error(`Enter a ${field} first`);
      return;
    }
    setAiBusy(field);
    const toastId = toast.loading("Improving with AI...");
    try {
      const result = await aiService.improve(field, text, form.categoryId);
      setForm((f) => ({ ...f, [field]: result.data.text }));
      toast.dismiss(toastId);
      toast.success(`${field === "title" ? "Title" : "Description"} improved`);
    } catch {
      const improved = improveTextLocally(field, text);
      setForm((f) => ({ ...f, [field]: improved }));
      toast.dismiss(toastId);
      toast.info("Used local polish — AI service unavailable");
    } finally {
      setAiBusy(null);
    }
  }

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const added = await filesToAttachments(files);
      setAttachments((prev) => [...prev, ...added].slice(0, 5));
      toast.success(`${added.length} file(s) attached`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!meta) return;
    setLoading(true);
    try {
      const assignedAgentId = pickAgent(meta.agents);
      const result = await ticketService.create({
        title: form.title,
        description: form.description,
        customerId: form.customerId,
        priority: form.priority,
        assignedAgentId: assignedAgentId || undefined,
        tags: attachmentsToTags(form.categoryId, attachments),
      });
      toast.success("Ticket created successfully");
      router.push(`/tickets/${result.data.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create ticket");
    } finally {
      setLoading(false);
    }
  }

  const category = CATEGORIES.find((c) => c.id === form.categoryId);

  return (
    <DashboardLayout title="Create Ticket">
      <form onSubmit={submit} className="card-panel mx-auto max-w-2xl space-y-5">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-700">Title</label>
            <Button type="button" variant="ghost" size="sm" onClick={() => improve("title")} disabled={aiBusy === "title"}>
              {aiBusy === "title" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Improve with AI
            </Button>
          </div>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Brief issue title" required />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-700">Description</label>
            <Button type="button" variant="ghost" size="sm" onClick={() => improve("description")} disabled={aiBusy === "description"}>
              {aiBusy === "description" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Improve with AI
            </Button>
          </div>
          <Textarea className="min-h-32" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your problem in detail" required />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">
            Category
            <select className="field-select mt-1" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {category ? (
              <p className="mt-2 text-xs text-slate-500">
                Department: <strong className="text-slate-700">{category.department}</strong> — auto-assigns to an available agent.
              </p>
            ) : null}
          </label>
          <label className="text-sm font-semibold text-slate-700">
            Priority
            <select className="field-select mt-1" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              {(meta?.priorities || ["low", "medium", "high", "urgent"]).map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </label>
        </div>

        {user?.role !== "user" && meta ? (
          <label className="text-sm font-semibold text-slate-700">
            Customer
            <select className="field-select mt-1" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} required>
              {meta.customers.map((c) => (
                <option key={c.id} value={c.id}>{c.company}</option>
              ))}
            </select>
          </label>
        ) : null}

        <div>
          <label
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-[#0369a1] hover:bg-sky-50/50"
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? <Loader2 className="mb-2 h-6 w-6 animate-spin text-[#0369a1]" /> : <Paperclip className="mb-2 h-6 w-6 text-slate-400" />}
            <span className="text-sm font-medium text-slate-700">Click to attach images or files (max 2MB each)</span>
            <input ref={fileRef} type="file" className="hidden" multiple accept="image/*,.pdf,.doc,.docx" onChange={(e) => onFiles(e.target.files)} />
          </label>
          <AttachmentPreviewList files={attachments} onRemove={(id) => setAttachments((a) => a.filter((f) => f.id !== id))} />
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" variant="success" disabled={loading}>{loading ? "Creating..." : "Create Ticket"}</Button>
        </div>
      </form>
    </DashboardLayout>
  );
}
