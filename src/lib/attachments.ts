export type FileAttachment = {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
};

const MAX_SIZE = 2 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

export function isImageType(type: string) {
  return IMAGE_TYPES.includes(type) || type.startsWith("image/");
}

export async function filesToAttachments(files: FileList | null): Promise<FileAttachment[]> {
  if (!files) return [];
  const list: FileAttachment[] = [];

  for (const file of Array.from(files).slice(0, 5)) {
    if (file.size > MAX_SIZE) {
      throw new Error(`${file.name} exceeds 2MB limit`);
    }
    const dataUrl = await readAsDataUrl(file);
    list.push({
      id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: file.name,
      type: file.type || "application/octet-stream",
      size: file.size,
      dataUrl,
    });
  }

  return list;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

/** Encode attachments into ticket tags for persistence */
export function attachmentsToTags(categoryId: string, attachments: FileAttachment[]): string[] {
  const tags = [categoryId];
  for (const file of attachments) {
    tags.push(`attach:${encodeURIComponent(JSON.stringify({ name: file.name, type: file.type, data: file.dataUrl }))}`);
  }
  return tags;
}

export function parseAttachmentsFromTags(tags: string[]): FileAttachment[] {
  return tags
    .filter((t) => t.startsWith("attach:"))
    .map((t, index) => {
      try {
        const raw = decodeURIComponent(t.slice(7));
        const parsed = JSON.parse(raw) as { name: string; type: string; data: string };
        return {
          id: `parsed_${index}`,
          name: parsed.name,
          type: parsed.type,
          size: 0,
          dataUrl: parsed.data,
        };
      } catch {
        const legacyName = t.replace("attach:", "").replace("file:", "");
        return null;
      }
    })
    .filter((x): x is FileAttachment => Boolean(x));
}
