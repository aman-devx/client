"use client";

import { FormEvent, useState } from "react";
import { Sparkles, Send } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export function ResolveMessageModal({
  open,
  onClose,
  subject,
  body,
  loading,
  sending,
  onRegenerate,
  onSend,
  onSubjectChange,
  onBodyChange,
}: {
  open: boolean;
  onClose: () => void;
  subject: string;
  body: string;
  loading?: boolean;
  sending?: boolean;
  onRegenerate: () => void;
  onSend: () => void;
  onSubjectChange: (v: string) => void;
  onBodyChange: (v: string) => void;
}) {
  if (!open) return null;

  return (
    <Modal title="Resolution message" subtitle="AI-generated for the ticket creator" onClose={onClose} wide>
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            onSend();
          }}
        >
          <label className="block text-sm font-medium text-slate-700">
            Email subject
            <Input className="mt-1" value={subject} onChange={(e) => onSubjectChange(e.target.value)} required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Message to creator
            <Textarea className="mt-1 min-h-52 font-normal leading-relaxed" value={body} onChange={(e) => onBodyChange(e.target.value)} required />
          </label>
          <p className="text-xs text-slate-500">
            This message summarizes the issue, resolution steps, and closes the ticket professionally.
          </p>
          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" variant="ghost" onClick={onRegenerate} disabled={loading}>
              <Sparkles className="h-4 w-4" /> Regenerate
            </Button>
            <Button type="submit" disabled={sending || !body.trim()}>
              <Send className="h-4 w-4" />
              {sending ? "Sending..." : "Send to creator"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
