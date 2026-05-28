"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Mail, Sparkles, CheckCircle2 } from "lucide-react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { AttachmentGallery } from "@/components/common/attachment-preview";
import { AiSummaryCard } from "@/components/ai/ai-summary-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/ui/modal";
import { SkeletonTicketDetail } from "@/components/ui/skeleton";
import { ResolveMessageModal } from "@/components/tickets/resolve-message-modal";
import { ErrorState } from "@/components/common/error-state";
import { useAuth } from "@/hooks/useAuth";
import { aiService } from "@/services/ai.service";
import { ticketService } from "@/services/ticket.service";
import { metaService } from "@/services/meta.service";
import { parseAttachmentsFromTags } from "@/lib/attachments";
import { categoryLabel } from "@/lib/constants";
import { toast } from "@/lib/toast";
import { formatDate, formatTicketId, titleCase } from "@/lib/utils";
import type { Meta } from "@/types/api.types";
import type { AiInsight } from "@/types/ai.types";
import type { Ticket } from "@/types/ticket.types";

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAdmin, isAgent } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [comment, setComment] = useState("");
  const [internalComment, setInternalComment] = useState(true);
  const [editInsight, setEditInsight] = useState<AiInsight | null>(null);
  const [emailDraft, setEmailDraft] = useState<{ subject: string; body: string } | null>(null);
  const [showEmail, setShowEmail] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [showResolve, setShowResolve] = useState(false);
  const [resolveDraft, setResolveDraft] = useState({ subject: "", body: "" });
  const [resolveLoading, setResolveLoading] = useState(false);

  const canManage = isAdmin || isAgent;
  const latestInsight = ticket?.aiInsights[0] || null;

  const load = useCallback(async () => {
    if (!id) return;
    setError("");
    setLoading(true);
    try {
      const [ticketRes, metaRes] = await Promise.all([ticketService.get(id), metaService.get()]);
      setTicket(ticketRes.data);
      setMeta(metaRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ticket not found");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  function toastEmailResult(email?: { success?: boolean; error?: string }, enabled = true) {
    if (!enabled || !email) return;
    if (email.success) toast.success("Email notification sent to creator");
    else toast.error(email.error || "Email could not be delivered");
  }

  async function updateStatus(status: string) {
    if (!ticket || status === ticket.status) return;
    setBusy("status");
    try {
      const res = await ticketService.updateStatus(ticket.id, status, user?.agentId, notifyEmail);
      setTicket(res.data);
      toast.success(`Status updated to ${titleCase(status)}`);
      toastEmailResult((res as { email?: { success?: boolean; error?: string } }).email, notifyEmail);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Status update failed");
    } finally {
      setBusy("");
    }
  }

  async function assign(assignedAgentId: string) {
    if (!ticket) return;
    setBusy("assign");
    try {
      const res = await ticketService.assign(ticket.id, assignedAgentId || null, notifyEmail);
      setTicket(res.data);
      toast.success("Assignment updated");
      toastEmailResult((res as { email?: { success?: boolean; error?: string } }).email, notifyEmail);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Assignment failed");
    } finally {
      setBusy("");
    }
  }

  async function addComment(e: FormEvent) {
    e.preventDefault();
    if (!ticket || !comment.trim()) return;
    setBusy("comment");
    try {
      const res = await ticketService.addComment(ticket.id, comment, user?.agentId, internalComment, notifyEmail && !internalComment);
      setTicket(res.data);
      setComment("");
      toast.success(internalComment ? "Internal comment added" : "Comment added");
      toastEmailResult((res as { email?: { success?: boolean; error?: string } }).email, notifyEmail && !internalComment);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add comment");
    } finally {
      setBusy("");
    }
  }

  async function sendEmailToCustomer() {
    if (!ticket || !emailDraft) return;
    setBusy("send");
    try {
      await ticketService.sendEmail(ticket.id, emailDraft.subject, emailDraft.body);
      setShowEmail(false);
      toast.success("Email sent to customer");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send email");
    } finally {
      setBusy("");
    }
  }

  async function regenerateAi() {
    if (!ticket) return;
    setBusy("ai");
    const tid = toast.loading("Generating AI insight...");
    try {
      const res = await aiService.regenerateSummary(ticket.id, user?.agentId);
      setTicket(res.data);
      toast.dismiss(tid);
      toast.success("AI insight generated");
    } catch (err) {
      toast.dismiss(tid);
      toast.error(err instanceof Error ? err.message : "AI generation failed");
    } finally {
      setBusy("");
    }
  }

  async function draftEmail() {
    if (!ticket) return;
    setBusy("email");
    const tid = toast.loading("Drafting email with AI...");
    try {
      const res = await aiService.emailDraft(ticket.id);
      setEmailDraft(res.data);
      setShowEmail(true);
      toast.dismiss(tid);
      toast.success("Email draft ready");
    } catch (err) {
      toast.dismiss(tid);
      toast.error(err instanceof Error ? err.message : "Email draft failed");
    } finally {
      setBusy("");
    }
  }

  async function generateResolveMessage() {
    if (!ticket) return;
    setShowResolve(true);
    setResolveLoading(true);
    const tid = toast.loading("Analyzing ticket and drafting resolution...");
    try {
      const agentName = meta?.agents.find((a) => a.id === user?.agentId)?.name || user?.name;
      const res = await aiService.resolveDraft(ticket.id, agentName);
      setResolveDraft(res.data);
      toast.dismiss(tid);
      toast.success("AI resolution message ready");
    } catch (err) {
      toast.dismiss(tid);
      toast.error(err instanceof Error ? err.message : "Could not generate resolution message");
      setShowResolve(false);
    } finally {
      setResolveLoading(false);
    }
  }

  async function sendResolveToCreator() {
    if (!ticket || !resolveDraft.body.trim()) return;
    setBusy("resolve");
    try {
      const res = await ticketService.sendResolve(
        ticket.id,
        resolveDraft.subject,
        resolveDraft.body,
        user?.agentId,
        true,
      );
      setTicket(res.data.ticket);
      setShowResolve(false);
      toast.success("Resolution sent to ticket creator");
      toastEmailResult(res.data.email);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send resolution");
    } finally {
      setBusy("");
    }
  }

  async function saveInsight(e: FormEvent) {
    e.preventDefault();
    if (!editInsight || !ticket) return;
    setBusy("insight");
    try {
      const res = await aiService.updateInsight(editInsight.id, editInsight);
      setTicket(res.data);
      setEditInsight(null);
      toast.success("AI insight saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy("");
    }
  }

  if (loading) {
    return (
      <DashboardLayout title="Ticket">
        <SkeletonTicketDetail />
      </DashboardLayout>
    );
  }

  if (error || !ticket) {
    return (
      <DashboardLayout title="Ticket">
        <ErrorState message={error || "Not found"} onRetry={load} />
      </DashboardLayout>
    );
  }

  const attachments = parseAttachmentsFromTags(ticket.tags);
  const categoryTag = ticket.tags.find((t) => !t.startsWith("attach:") && CATEGORIES_IDS.has(t));

  return (
    <DashboardLayout title={formatTicketId(ticket.id)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-slate-500">{ticket.id}</p>
          <h2 className="text-2xl font-bold text-slate-900">{ticket.title}</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge value={titleCase(ticket.status)} />
            <Badge value={titleCase(ticket.priority)} />
            {categoryTag ? <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{categoryLabel(categoryTag)}</span> : null}
          </div>
        </div>
        {canManage ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={draftEmail} disabled={busy === "email"}>
              <Mail className="h-4 w-4" /> Write with AI
            </Button>
            {isAgent || isAdmin ? (
              <Button onClick={generateResolveMessage} disabled={busy === "resolve" || resolveLoading}>
                <Sparkles className="h-4 w-4" /> Generate AI Resolve Message
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <section className="card-panel">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Description</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{ticket.description}</p>
            <AttachmentGallery files={attachments} />
          </section>

          {canManage ? (
            <AiSummaryCard insight={latestInsight} onRegenerate={regenerateAi} onEdit={() => latestInsight && setEditInsight(latestInsight)} loading={busy === "ai"} />
          ) : null}

          <section className="card-panel">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Conversation</h3>
            <div className="mt-4 space-y-3">
              {ticket.messages.map((msg) => (
                <div key={msg.id} className={`rounded-xl border p-4 ${msg.internal ? "border-amber-200 bg-amber-50" : "border-slate-200 bg-slate-50/80"}`}>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">
                      {msg.authorType === "agent" ? meta?.agents.find((a) => a.id === msg.authorId)?.name || "Agent" : ticket.customer?.name}
                      {msg.internal ? " · Internal" : ""}
                    </span>
                    <span>{formatDate(msg.createdAt)}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-800">{msg.body}</p>
                </div>
              ))}
            </div>

            {canManage ? (
              <form onSubmit={addComment} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add a comment..." className="min-h-24 bg-white" />
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                  <input type="checkbox" className="cursor-pointer" checked={internalComment} onChange={(e) => setInternalComment(e.target.checked)} />
                  Internal only (agents/admin)
                </label>
                <Button type="submit" disabled={!comment.trim() || busy === "comment"}>Add comment</Button>
              </form>
            ) : null}
          </section>
        </div>

        <aside className="space-y-4">
          {canManage && meta ? (
            <section className="card-panel">
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Controls</h3>
              <label className="mt-3 block text-sm font-medium text-slate-700">
                Status
                <select className="field-select mt-1" value={ticket.status} onChange={(e) => updateStatus(e.target.value)} disabled={busy === "status"}>
                  {meta.statuses.map((s) => (
                    <option key={s} value={s}>{titleCase(s)}</option>
                  ))}
                </select>
              </label>
              <label className="mt-3 block text-sm font-medium text-slate-700">
                Assigned agent
                <select className="field-select mt-1" value={ticket.assignedAgentId || ""} onChange={(e) => assign(e.target.value)} disabled={busy === "assign"}>
                  <option value="">Unassigned</option>
                  {meta.agents.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </label>
              <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" className="cursor-pointer" checked={notifyEmail} onChange={(e) => setNotifyEmail(e.target.checked)} />
                Send email notification to creator
              </label>
              {isAgent || isAdmin ? (
                <Button type="button" className="mt-4 w-full" variant="success" onClick={generateResolveMessage} disabled={resolveLoading}>
                  <CheckCircle2 className="h-4 w-4" /> Resolve & notify creator
                </Button>
              ) : null}
            </section>
          ) : null}

          <section className="card-panel">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Customer</h3>
            <p className="mt-2 font-semibold text-slate-900">{ticket.customer?.company}</p>
            <p className="text-sm text-slate-600">{ticket.customer?.email}</p>
            <p className="mt-2 text-xs text-slate-500">Plan: {ticket.customer?.plan}</p>
          </section>

          <section className="card-panel">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Status history</h3>
            <div className="mt-3 space-y-3">
              {ticket.statusHistory.map((h) => (
                <div key={h.id} className="border-l-2 border-[#0369a1] pl-3 text-sm">
                  <p className="font-medium text-slate-800">{h.fromStatus ? `${titleCase(h.fromStatus)} → ` : ""}{titleCase(h.toStatus)}</p>
                  <p className="text-xs text-slate-500">{formatDate(h.createdAt)}</p>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {editInsight ? (
        <Modal title="Edit AI output" subtitle="Human review" onClose={() => setEditInsight(null)}>
          <form className="space-y-4" onSubmit={saveInsight}>
            <label className="block text-sm font-medium text-slate-700">
              Summary
              <Textarea className="mt-1 min-h-24" value={editInsight.summary} onChange={(e) => setEditInsight({ ...editInsight, summary: e.target.value })} />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Suggested priority
                <select className="field-select mt-1" value={editInsight.suggestedPriority} onChange={(e) => setEditInsight({ ...editInsight, suggestedPriority: e.target.value })}>
                  {(meta?.priorities || []).map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Sentiment
                <select className="field-select mt-1" value={editInsight.sentiment} onChange={(e) => setEditInsight({ ...editInsight, sentiment: e.target.value })}>
                  {(meta?.sentiments || []).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block text-sm font-medium text-slate-700">
              Next action
              <Textarea className="mt-1 min-h-20" value={editInsight.nextAction} onChange={(e) => setEditInsight({ ...editInsight, nextAction: e.target.value })} />
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditInsight(null)}>Cancel</Button>
              <Button type="submit" disabled={busy === "insight"}>Save review</Button>
            </div>
          </form>
        </Modal>
      ) : null}

      <ResolveMessageModal
        open={showResolve}
        onClose={() => setShowResolve(false)}
        subject={resolveDraft.subject}
        body={resolveDraft.body}
        loading={resolveLoading}
        sending={busy === "resolve"}
        onRegenerate={generateResolveMessage}
        onSend={sendResolveToCreator}
        onSubjectChange={(subject) => setResolveDraft((d) => ({ ...d, subject }))}
        onBodyChange={(body) => setResolveDraft((d) => ({ ...d, body }))}
      />

      {showEmail && emailDraft ? (
        <Modal title="AI email draft" subtitle="Review before sending" onClose={() => setShowEmail(false)} wide>
          <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Subject
              <Input className="mt-1" value={emailDraft.subject} onChange={(e) => setEmailDraft({ ...emailDraft, subject: e.target.value })} />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Body
              <Textarea className="mt-1 min-h-48" value={emailDraft.body} onChange={(e) => setEmailDraft({ ...emailDraft, body: e.target.value })} />
            </label>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setShowEmail(false)}>Close</Button>
              <Button onClick={sendEmailToCustomer} disabled={busy === "send"}>{busy === "send" ? "Sending..." : "Send email"}</Button>
            </div>
          </div>
        </Modal>
      ) : null}
    </DashboardLayout>
  );
}

const CATEGORIES_IDS = new Set(["account-access", "software-apps", "billing", "network", "email", "hardware", "security"]);
