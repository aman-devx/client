"use client";

import { Download, X } from "lucide-react";
import { isImageType, type FileAttachment } from "@/lib/attachments";
import { cx } from "@/lib/utils";

export function AttachmentPreviewList({
  files,
  onRemove,
}: {
  files: FileAttachment[];
  onRemove?: (id: string) => void;
}) {
  if (!files.length) return null;

  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {files.map((file) => (
        <div key={file.id} className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
          {onRemove ? (
            <button
              type="button"
              onClick={() => onRemove(file.id)}
              className="absolute right-2 top-2 z-10 rounded-full bg-white p-1 shadow ring-1 ring-slate-200 hover:bg-rose-50"
              aria-label="Remove"
            >
              <X className="h-3.5 w-3.5 text-slate-600" />
            </button>
          ) : null}
          {isImageType(file.type) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={file.dataUrl} alt={file.name} className="mb-2 max-h-40 w-full rounded-lg object-contain bg-white" />
          ) : (
            <div className="mb-2 flex h-24 items-center justify-center rounded-lg bg-white text-xs text-slate-500">File preview</div>
          )}
          <p className="truncate text-xs font-semibold text-slate-700">{file.name}</p>
          <a
            href={file.dataUrl}
            download={file.name}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0369a1] hover:underline"
          >
            <Download className="h-3 w-3" /> Download
          </a>
        </div>
      ))}
    </div>
  );
}

export function AttachmentGallery({ files, className }: { files: FileAttachment[]; className?: string }) {
  if (!files.length) return null;
  return (
    <div className={cx("mt-4", className)}>
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Attachments</p>
      <AttachmentPreviewList files={files} />
    </div>
  );
}
